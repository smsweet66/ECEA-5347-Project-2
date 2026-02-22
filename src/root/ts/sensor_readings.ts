import { Point, SensorReading, TemperatureFormat } from "./sensor_reading.js";

/**
 * Stores the latest received sensor readings up to the provided max ammount
 */
export class SensorReadings {
    /** The temperature format for the readings */
    public temperature_format: TemperatureFormat;
    /** The max number of readings to hold */
    private max_size: number;
    /** The list of sensor readings */
    public readings: SensorReading[];

    public constructor(max_size: number) {
        this.max_size = max_size;
        this.temperature_format = TemperatureFormat.Fahrenheit;
        this.readings = [];
    }

    /**
     * Inserts a sensor reading into the list, converting the temperature format
     * if necessary, and discarding the oldest reading, if necessary
     * @param reading the sensor reading
     */
    public insert(reading: SensorReading) {
        switch (this.temperature_format) {
            case TemperatureFormat.Fahrenheit:
                reading.toFahrenheit();
                break;
            case TemperatureFormat.Celsius:
                reading.toCelsius();
                break;
        }

        if (this.readings.push(reading) > this.max_size) {
            this.readings.shift();
        }
    }

    /**
     * Calculates the average temperature
     * @returns The average temperature, or 0 if there are no readings
     */
    public averageTemperature(): number {
        if (this.readings.length == 0) {
            return 0;
        }

        var sum = this.readings.map(function (sensor_reading) {
            return sensor_reading.temperature;
        }).reduce(function (sum, current_reading) {
            return sum + current_reading;
        }, 0);

        return sum / this.readings.length;
    }

    /**
     * Determines the maximum temperature
     * @returns The maximum temperature, or -infinity if there are no readings
     */
    public maximumTemperature(): number {
        var temperatures = this.readings.map(function (sensor_reading) {
            return sensor_reading.temperature;
        });

        return Math.max(...temperatures)
    }

    /**
     * Determines the minimum temperature
     * @returns The minimum temperature, or infinity if there are no readings
     */
    public minimumTemperature(): number {
        var temperatures = this.readings.map(function (sensor_reading) {
            return sensor_reading.temperature;
        });

        return Math.min(...temperatures)
    }

    /**
     * Calculates the average humidity
     * @returns The average humidity, or 0 if there are no readings
     */
    public averageHumidity(): number {
        if (this.readings.length == 0) {
            return 0;
        }

        var sum = this.readings.map(function (sensor_reading) {
            return sensor_reading.humidity;
        }).reduce(function (sum, current_reading) {
            return sum + current_reading;
        }, 0);

        return sum / this.readings.length;
    }

    /**
     * Determines the maximum humidity
     * @returns The maximum humidity, or -infinity if there are no readings
     */
    public maximumHumidity(): number {
        var humidities = this.readings.map(function (sensor_reading) {
            return sensor_reading.humidity;
        });

        return Math.max(...humidities)
    }

    /**
     * Determines the minimum humidity
     * @returns The minimum humidity, or infinity if there are no readings
     */
    public minimumHumidity(): number {
        var humidities = this.readings.map(function (sensor_reading) {
            return sensor_reading.humidity;
        });

        return Math.min(...humidities)
    }

    /**
     * Toggles the temperature format of all readings
     */
    public toggleFormat() {
        switch (this.temperature_format) {
            case TemperatureFormat.Fahrenheit:
                this.toCelsius();
                break;
            case TemperatureFormat.Celsius:
                this.toFahrenheit();
                break;
        }
    }

    /**
     * Switches the temperature format to Celsius
     */
    private toCelsius() {
        if (this.temperature_format == TemperatureFormat.Fahrenheit) {
            this.temperature_format = TemperatureFormat.Celsius;
            this.readings.forEach(function (_reading, index, readings) {
                readings[index].toCelsius();
            })
        }
    }

    /**
     * Switches the temperature format to Fahrenheit
     */
    private toFahrenheit() {
        if (this.temperature_format == TemperatureFormat.Celsius) {
            this.temperature_format = TemperatureFormat.Fahrenheit;
            this.readings.forEach(function (_reading, index, readings) {
                readings[index].toFahrenheit();
            })
        }
    }

    /**
     * Creates a list of x,y coordinates from the sensor readings
     * @returns A list of x,y coordinates used for plotting on a graph
     */
    public toPoints(): Point[] {
        return this.readings.map(function (reading) {
            return reading.toPoint();
        })
    }
}
