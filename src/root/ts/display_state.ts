/** The different display modes */
export enum DisplayMode {
    None = "None",
    OneReading = "OneReading",
    TenReadings = "TenReadings",
    Statistics = "Statistics",
    Shutdown = "Shutdown"
}

/** The display mode and its current progress */
export class DisplayState {
    /** The current mode */
    public display_mode: DisplayMode;
    /** Whether the mode is finished with its processing */
    public in_progress: boolean;

    public constructor() {
        this.display_mode = DisplayMode.None;
        this.in_progress = false;
    }
}
