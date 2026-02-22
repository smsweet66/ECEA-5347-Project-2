/**
 * The temperature unit
 */
export enum TemperatureFormat {
    Fahrenheit = "Fahrenheit",
    Celsius = "Celsius",
}

/**
 * An x,y coordinate
 */
export type Point = {
    x: number,
    y: number
};

/**
 * A sensor reading containing the temperature, humidity, and timestamp
 */
export class SensorReading {
    /** The reading's temperature format */
    private temperature_format: TemperatureFormat;

    /** The reading's temperature */
    public temperature: number;
    /** The reading's humidity */
    public humidity: number;
    /** The reading's timestamp */
    public timestamp: number;

    public constructor(temperature_format: TemperatureFormat, temperature: number, humidity: number, timestamp: number) {
        this.temperature_format = temperature_format;
        this.temperature = temperature;
        this.humidity = humidity;
        this.timestamp = timestamp;
    }

    /**
     * Deserializes a json string into a sensor reading
     * @param json_string The serialized sensor reading
     * @returns The deserialized sensor reading
     */
    public static fromJson(json_string: string): SensorReading {
        let sensor_reading = JSON.parse(json_string);
        return new SensorReading(
            sensor_reading.temperature_format,
            sensor_reading.temperature,
            sensor_reading.humidity,
            sensor_reading.timestamp
        );
    }

    /**
     * Converts the temperature to Celsius
     */
    public toCelsius() {
        if (this.temperature_format == TemperatureFormat.Fahrenheit) {
            this.temperature = (this.temperature - 32) * (5 / 9);
            this.temperature_format = TemperatureFormat.Celsius;
        }
    }

    /**
     * Converts the temperature to Fahrenheit
     */
    public toFahrenheit() {
        if (this.temperature_format == TemperatureFormat.Celsius) {
            this.temperature = (this.temperature * (9 / 5)) + 32;
            this.temperature_format = TemperatureFormat.Fahrenheit;
        }
    }

    /**
     * Creates a string representation of the reading
     * @returns string representation of the reading
     */
    public toString(): string {
        return `Temperature: ${this.temperatureString()}\n` +
            `Humidity: ${this.humidityString()}\n` +
            `Timestamp: ${this.timestampString()}`;
    }

    /**
     * Creates a formatted temperature string
     * @returns the formatted temperature string
     */
    public temperatureString(): string {
        return `${this.temperature.toFixed(4)}° ${this.temperature_format}`;
    }

    /**
     * Creates a formatted humidity string
     * @returns the formatted humidity string
     */
    public humidityString(): string {
        return `${this.humidity.toFixed(4)}%`;
    }

    /**
     * Creates a formatted timestamp string
     * @returns the formatted timestamp string
     */
    public timestampString(): string {
        return `${this.timestamp.toFixed(4)}`;
    }

    /**
     * Creates an x,y coordinate using the temperature and humidity
     * @returns the temperature and humidity as an x,y coordinate
     */
    public toPoint(): Point {
        return {
            x: this.temperature,
            y: this.humidity,
        }
    }
}
