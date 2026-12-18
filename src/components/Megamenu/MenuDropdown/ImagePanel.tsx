import type {DropdownImage} from "../../../domain/megamenu.types.ts";

export function ImagePanel({images}: {images: DropdownImage[]}) {
    const first = images[0];
    if (!first) return null;

    return (
        <ul className="megamenu-images" data-position={first.position}>
            {images.map(({src, alt, href, label}, index) => {
                const picture = <img src={src} alt={alt} loading="lazy" />;
                return (
                    <li key={index}>
                        {href ? <a href={href} aria-label={label}>{picture}</a> : picture}
                    </li>
                );
            })}
        </ul>
    );
}
