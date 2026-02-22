import json
import time

import tornado.websocket

from root.websocket.pseudo_sensor import PseudoSensor


class WebsocketHandler(tornado.websocket.WebSocketHandler):
    """
    Handles websocket requests for sensor readings
    """
    pseudo_sensor: PseudoSensor

    def open(self):  # type: ignore
        self.pseudo_sensor = PseudoSensor()
        print("new connection")

    def on_message(self, message: str | bytes):
        match message:
            case "OneReading":
                self.send_reading()
            case "TenReadings":
                for _ in range(10):
                    self.send_reading()
                    time.sleep(1)
            case "Shutdown":
                exit(0)
            case _:
                pass

    def on_close(self):
        print("Goodbye")

    def check_origin(self, origin: str) -> bool:
        return True

    def send_reading(self):
        """
        Sends a sensor reading to the connected client
        """
        self.write_message(json.dumps(self.pseudo_sensor.capture_reading().to_json()))
