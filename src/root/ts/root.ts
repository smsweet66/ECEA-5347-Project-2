import { Chart, ChartConfiguration, ChartData, ChartOptions } from "chart.js/auto";
import { DisplayMode, DisplayState } from "./display_state.js";
import { SensorReading } from "./sensor_reading.js";
import { SensorReadings } from "./sensor_readings.js";

/** The websocket connection */
let websocket: WebSocket;
/** The current item displayed */
let display_state: DisplayState;
/** The list of received sensor readings */
let sensor_readings: SensorReadings;
/** The number of readings received since the last request */
let num_readings_received: number;

/**
 * Dataset configuration for the graph
 */
const data: ChartData = {
    datasets: [{
        label: "Sensor Data",
        data: []
    }]
};

/**
 * Axes configuration for the graph
 */
const options: ChartOptions = {
    scales: {
        x: {
            type: "linear",
            position: "bottom",
            title: {
                display: true,
                text: "Temperature (° Fahrenheit)"
            }
        },
        y: {
            type: "linear",
            position: "left",
            title: {
                display: true,
                text: "Humidity (%)"
            }
        }
    }
}

/**
 * Full configuration for the graph
 */
const config: ChartConfiguration = {
    type: "scatter",
    data,
    options
}

/**
 * Graph that displays the last ten readings
 */
let ten_readings_chart: Chart;

// on document load
$(function () {
    websocket = new WebSocket("/websocket");
    display_state = new DisplayState();
    sensor_readings = new SensorReadings(10);
    ten_readings_chart = new Chart("ten_readings_chart", config);

    websocket.onmessage = function (event: MessageEvent) {
        sensor_readings.insert(SensorReading.fromJson(event.data));
        switch (display_state.display_mode) {
            case DisplayMode.OneReading:
            case DisplayMode.TenReadings:
                num_readings_received += 1;
        }

        handle_current_mode();
    }

    websocket.onclose = function () {
        if (display_state.display_mode == DisplayMode.Shutdown) {
            close();
        } else {
            alert("The connection closed unexpectedly!");
        }
    }

    $("#shutdown_button").on("click", function () {
        request_mode(DisplayMode.Shutdown);
    })

    $("#temperature_format_button").on("click", function () {
        sensor_readings.toggleFormat();
        handle_current_mode();
    })

    $("#one_reading_button").on("click", function () {
        request_mode(DisplayMode.OneReading);
    })

    $("#ten_readings_button").on("click", function () {
        request_mode(DisplayMode.TenReadings);
    })

    $("#statistics_button").on("click", function () {
        request_mode(DisplayMode.Statistics);
    })

    $("#temperature_alarm").on("keyup", function () {
        handle_temperature_alarm();
    })

    $("#humidity_alarm").on("keyup", function () {
        handle_humidity_alarm();
    })
});

/**
 * Attempts to switch the current display mode to the requested mode
 * @param mode The mode being requested
 */
function request_mode(mode: DisplayMode) {
    if (display_state.in_progress) {
        alert("Command currently in progress!");
        return;
    }

    display_state.display_mode = mode;
    display_state.in_progress = true;

    switch (display_state.display_mode) {
        case DisplayMode.OneReading:
        case DisplayMode.TenReadings:
            num_readings_received = 0;
            websocket.send(display_state.display_mode);
            break;
        default:
            break;
    }

    handle_current_mode();
}

/**
 * Handler function for updating various html elements based on the current command
 */
function handle_current_mode() {
    switch (display_state.display_mode) {
        case DisplayMode.None:
            handle_mode_no_command();
            break;
        case DisplayMode.OneReading:
            handle_mode_one_reading();
            break;
        case DisplayMode.TenReadings:
            handle_mode_ten_readings();
            break;
        case DisplayMode.Statistics:
            handle_mode_statistics();
            break;
        case DisplayMode.Shutdown:
            websocket.send(display_state.display_mode);
            break;
    }

    handle_temperature_alarm();
    handle_humidity_alarm();
}

/**
 * Shows the element that displays a basic message indicating that there is no active display mode
 */
function handle_mode_no_command() {
    $("#one_reading").hide();
    $("#ten_readings").hide();
    $("#statistics").hide();

    $("#display_none").show();
    display_state.in_progress = false;
}

/**
 * Shows the element that displays the latest sensor reading
 */
function handle_mode_one_reading() {
    $("#display_none").hide();
    $("#ten_readings").hide();
    $("#statistics").hide();

    if (sensor_readings.readings.length == 0) {
        $("#one_reading_text").text("No Readings Yet");
    } else {
        $("#one_reading_text").text(sensor_readings.readings[sensor_readings.readings.length - 1].toString());
    }

    $("#one_reading").show();
    if (num_readings_received == 1) {
        display_state.in_progress = false;
    }
}

/**
 * Shows the element that displays the last ten readings in a graph
 */
function handle_mode_ten_readings() {
    $("#display_none").hide();
    $("#one_reading").hide();
    $("#statistics").hide();

    // @ts-expect-error
    ten_readings_chart.options.scales.x.title.text = `Temperature (° ${sensor_readings.temperature_format})`
    ten_readings_chart.data.datasets[0].data = sensor_readings.toPoints();
    ten_readings_chart.update();

    $("#ten_readings").show();
    if (num_readings_received == 10) {
        display_state.in_progress = false;
    }
}

/**
 * Shows the element that reports the average, minimum, and maximum temperature and humidity
 */
function handle_mode_statistics() {
    $("#display_none").hide();
    $("#one_reading").hide();
    $("#ten_readings").hide();

    if (sensor_readings.readings.length == 0) {
        $("#statistics_text").text("No Readings Yet");
    } else {
        $("#statistics_text").text(
            `Average Temperature: ${sensor_readings.averageTemperature().toFixed(4)}° ${sensor_readings.temperature_format}\n` +
            `Minimum Temperature: ${sensor_readings.minimumTemperature().toFixed(4)}° ${sensor_readings.temperature_format}\n` +
            `Maximum Temperature: ${sensor_readings.maximumTemperature().toFixed(4)}° ${sensor_readings.temperature_format}\n\n` +
            `Average Humidity: ${sensor_readings.averageHumidity().toFixed(4)}%\n` +
            `Minimum Humidity: ${sensor_readings.minimumHumidity().toFixed(4)}%\n` +
            `Maximum Humidity: ${sensor_readings.maximumHumidity().toFixed(4)}%`
        );
    }

    $("#statistics").show();
    display_state.in_progress = false;
}

/**
 * Handles the user inputted temperature alarm
 */
function handle_temperature_alarm() {
    let alarm_text: string = $("#temperature_alarm").val().toString();
    if (alarm_text.length == 0) {
        $("#temperature_alarm_output").text("Temperature is Nominal");
    } else {
        let alarm_value = parseFloat(alarm_text)
        if (alarm_value < sensor_readings.maximumTemperature()) {
            $("#temperature_alarm_output").text("Temperature Alarm Triggered");
        } else {
            $("#temperature_alarm_output").text("Temperature is Nominal");
        }
    }
}

/**
 * Handles the user inputted humidity alarm
 */
function handle_humidity_alarm() {
    let alarm_text: string = $("#humidity_alarm").val().toString();
    if (alarm_text.length == 0) {
        $("#humidity_alarm_output").text("Humidity is Nominal");
    } else {
        let alarm_value = parseFloat(alarm_text)
        if (alarm_value < sensor_readings.maximumHumidity()) {
            $("#humidity_alarm_output").text("Humidity Alarm Triggered");
        } else {
            $("#humidity_alarm_output").text("Humidity is Nominal");
        }
    }
}
