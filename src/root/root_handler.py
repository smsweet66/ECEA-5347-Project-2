import tornado.web


class RootHandler(tornado.web.RequestHandler):
    """
    Serves the main page for the web GUI
    """

    def get(self):
        self.render("index.html")  # type: ignore
