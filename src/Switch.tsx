export default function Switch({
    on,
    onChange,
    label,
}: {
    on: boolean;
    onChange: (value: boolean) => void;
    label: string;
}) {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={on}
            aria-label={label}
            onClick={() => onChange(!on)}
            className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                on ? 'bg-leaf-600' : 'bg-leaf-400/40'
            }`}
        >
            <span
                className={`absolute left-0.5 top-0.5 size-6 rounded-full bg-white shadow transition-transform ${
                    on ? 'translate-x-5' : 'translate-x-0'
                }`}
            />
        </button>
    );
}
