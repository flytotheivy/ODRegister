"""Publication metadata shared by writes and versioned projections."""

import re
from datetime import date
from typing import Literal, get_args

from pydantic import BaseModel, Field, StrictBool, field_validator, model_validator

FORMATS = ("CSV", "XLSX", "JSON", "XML", "GEOJSON", "RDF", "API", "PDF", "ZIP", "OTHER")
RETIRED_FORMATS = frozenset(("PDF", "RDF"))
TemporalResolution = Literal[
    "unknown",
    "punctual",
    "continuous",
    "hourly",
    "four_times_a_day",
    "three_times_a_day",
    "semidaily",
    "daily",
    "four_times_a_week",
    "three_times_a_week",
    "semiweekly",
    "weekly",
    "biweekly",
    "three_times_a_month",
    "semimonthly",
    "monthly",
    "bimonthly",
    "quarterly",
    "three_times_a_year",
    "semiannual",
    "annual",
    "biennial",
    "triennial",
    "quadrennial",
    "quinquennial",
    "decennial",
    "irregular",
    "other",
]
TEMPORAL_RESOLUTIONS = get_args(TemporalResolution)

FIELDS = (
    "publication_formats",
    "publication_format_other",
    "data_nature",
    "temporal_resolution",
    "coverage_mode",
    "coverage_start",
    "coverage_end",
    "contains_personal_data",
)


class DatasetMetadata(BaseModel):
    publication_formats: (
        list[
            Literal[
                "CSV",
                "XLSX",
                "JSON",
                "XML",
                "GEOJSON",
                "RDF",
                "API",
                "PDF",
                "ZIP",
                "OTHER",
            ]
        ]
        | None
    ) = Field(default=None, min_length=1, max_length=10)
    publication_format_other: str | None = Field(default=None, max_length=100)
    data_nature: Literal["raw", "statistical", "mixed"] | None = None
    temporal_resolution: TemporalResolution | None = None
    coverage_mode: Literal["range", "as_of", "ongoing"] | None = None
    coverage_start: date | None = None
    coverage_end: date | None = None
    contains_personal_data: StrictBool | None = None

    @field_validator("publication_formats")
    @classmethod
    def formats(cls, value):
        if value is not None:
            if len(value) != len(set(value)):
                raise ValueError("Duplicate publication format")
            return sorted(value, key=FORMATS.index)
        return value

    @field_validator("publication_format_other")
    @classmethod
    def other_text(cls, value):
        if value is not None:
            if any(ord(c) < 32 for c in value):
                raise ValueError("Invalid format description")
            return value.strip() or None
        return value

    @field_validator("coverage_start", "coverage_end", mode="before")
    @classmethod
    def iso_date(cls, value):
        if value is not None and not (
            type(value) is date
            or isinstance(value, str)
            and re.fullmatch(r"\d{4}-\d{2}-\d{2}", value)
        ):
            raise ValueError("Use an ISO calendar date")
        return value

    @model_validator(mode="after")
    def coherent(self):
        if self.publication_format_other and "OTHER" not in (
            self.publication_formats or []
        ):
            raise ValueError("Other format not selected")
        if self.coverage_end and self.coverage_mode != "range":
            raise ValueError("End date only applies to a range")
        if (
            self.coverage_start
            and self.coverage_end
            and self.coverage_start > self.coverage_end
        ):
            raise ValueError("Coverage dates reversed")
        return self


def complete(value):
    """Submission completeness; historical read projections remain nullable."""
    return bool(
        value.publication_formats
        and RETIRED_FORMATS.isdisjoint(value.publication_formats)
        and ("OTHER" not in value.publication_formats or value.publication_format_other)
        and value.data_nature
        and value.temporal_resolution
        and value.temporal_resolution != "other"
        and value.contains_personal_data is False
    )
