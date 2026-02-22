from dataclasses import dataclass
from datetime import datetime, timezone
from enum import Enum
from typing import Any


class TemperatureFormat(Enum):
    """
    Enum for the available temperature units
    """
    FAHRENHEIT = "Fahrenheit"
    Celsius = "Celsius"

    def to_json(self) -> str:
        return self.value


@dataclass
class SensorReading:
    """
    Represents a sensor reading with temperature, humidity and a timestamp

    :var Temperature: The temperature (either in Fahrenheit or in Celsius)
    :var Humidity: The humidity as a percentage
    :var Timestamp: the current time
    """
    temperature: float
    temperature_format: TemperatureFormat
    humidity: float
    timestamp: float

    def __init__(self, temperature: float, temperature_format: TemperatureFormat, humidity: float):
        """
        Initializes the sensor reading with the given values

        :param temperature: the temperature in degrees
        :type temperature: float
        :param temperature_format: the temperature unit (Fahrenheit or Celsius)
        :type temperature_format: TemperatureFormat
        :param humidity: the humidity percentage
        :type humidity: float
        :param timestamp: the timestamp for the reading (leave blank to use current time)
        :type timestamp: float | None
        """
        self.temperature = temperature
        self.temperature_format = temperature_format
        self.humidity = humidity
        self.timestamp = datetime.now(tz=timezone.utc).timestamp()

    def __str__(self) -> str:
        """
        String representation of the reading
        """
        return f"""
            Temperature: {self.temperature_str()}
            Humidity: {self.humidity_str()}
            Timestamp: {self.timestamp_str()}
        """

    def temperature_str(self) -> str:
        """
        String representation of the temperature

        :return: temperature formatted as a string
        :rtype: str
        """
        return f"{self.temperature:.4f}° {self.temperature_format.value}"

    def humidity_str(self) -> str:
        """
        String representation of the humidity

        :return: humidity formatted as a string
        :rtype: str
        """
        return f"{self.humidity:.4f}%"

    def timestamp_str(self) -> str:
        """
        String representation of the timestamp

        :return: timestamp formatted as a string
        :rtype: str
        """
        return f"{self.timestamp:.4f}"

    def to_celsius(self):
        """
        Converts the temperature to Celsius if it isn't already
        """
        if self.temperature_format == TemperatureFormat.FAHRENHEIT:
            self.temperature = (self.temperature - 32) * (5/9)
            self.temperature_format = TemperatureFormat.Celsius

    def to_fahrenheit(self):
        """
        Converts the temperature to Fahrenheit if it isn't already
        """
        if self.temperature_format == TemperatureFormat.Celsius:
            self.temperature = (self.temperature * (9/5)) + 32
            self.temperature_format = TemperatureFormat.FAHRENHEIT

    def to_json(self) -> dict[str, Any]:
        return {
            "temperature_format": self.temperature_format.to_json(),
            "temperature": self.temperature,
            "humidity": self.humidity,
            "timestamp": self.timestamp
        }
