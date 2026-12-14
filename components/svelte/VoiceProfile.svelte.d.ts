export default VoiceProfile;
type VoiceProfile = {
    $on?(type: string, callback: (e: any) => void): () => void;
    $set?(props: Partial<Props>): void;
};
declare const VoiceProfile: import("svelte").Component<{
    /**
     * The candidate described. Absent, nothing is drawn.
     */
    voice?: (import("./lib/types.js").Voice & Record<string, any>) | null;
    /**
     * Every trait, in order. Each value the voice has gets a line, whether or not the table draws its column; a missing value gets none (never "Unknown"). `source` adds " · {source}".
     */
    fields?: readonly import("./lib/types.js").VoiceField[];
    /**
     * The region's accessible name, host copy ("Achernar details"). The kit has no default.
     */
    label?: string;
    /**
     * Host copy after the trait lines, such as "Engine describes this voice by its tone only."
     */
    note?: string;
    /**
     * Host copy last: the source footer.
     */
    footer?: string;
    /**
     * The `data-ui-id` prefix.
     */
    uiId?: string;
}, {}, "">;
type Props = {
    /**
     * The candidate described. Absent, nothing is drawn.
     */
    voice?: (import("./lib/types.js").Voice & Record<string, any>) | null;
    /**
     * Every trait, in order. Each value the voice has gets a line, whether or not the table draws its column; a missing value gets none (never "Unknown"). `source` adds " · {source}".
     */
    fields?: readonly import("./lib/types.js").VoiceField[];
    /**
     * The region's accessible name, host copy ("Achernar details"). The kit has no default.
     */
    label?: string;
    /**
     * Host copy after the trait lines, such as "Engine describes this voice by its tone only."
     */
    note?: string;
    /**
     * Host copy last: the source footer.
     */
    footer?: string;
    /**
     * The `data-ui-id` prefix.
     */
    uiId?: string;
};
