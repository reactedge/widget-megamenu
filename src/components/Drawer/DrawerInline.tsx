import {useEffect} from "react";

interface DrawerInlineProps {
    id: string;
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
}

export const DrawerInline: React.FC<DrawerInlineProps> = ({
    id,
    isOpen,
    onClose,
    children,
}) => {
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };

        if (isOpen) {
            document.addEventListener("keydown", onKeyDown);
        }

        return () => {
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [isOpen, onClose]);

    return (
        <>
            <div
                className={`drawer-overlay ${isOpen ? "is-open" : ""}`}
                onClick={onClose}
            />

            <aside
                id={id}
                inert={!isOpen}
                className={`drawer ${isOpen ? "is-open" : ""}`}
            >
                {children}
            </aside>
        </>

    );
};
