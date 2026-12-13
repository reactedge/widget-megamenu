import { z } from 'zod';
import type {NavItem} from "../../domain/megamenu.types.ts";

const ThemeSchema = z.object({
    urlSuffix: z.string().optional().default(".html"),
    dropdownLayouts: z.record(
        z.string(),
        z.enum([
            'tiles',
            'list'
        ])
    ).optional()
}).strict();


const LinkSchema = z.object({
    id: z.string(),
    label: z.string(),
    url: z.string(),
    image: z.string().nullable().optional().default(null),
    meta: z.object({
        type: z.enum(['link', 'cta', 'banner']).optional(),
        icon: z.enum(['arrow', 'external']).optional(),
    }).optional().default({})
}).strict();

const MenuItemSchema: z.ZodType<NavItem> = z.lazy(() =>
    LinkSchema.extend({ children: z.array(MenuItemSchema) })
);

const ImageNodeSchema = z.object({
    image: z.object({
        src: z.string().trim().min(1),
        alt: z.string(),
        position: z.enum(['left', 'right']),
        href: z.string().trim().min(1).optional(),
        label: z.string().trim().min(1).optional()
    }).strict()
}).strict();

const TopLevelItemSchema = LinkSchema.extend({
    children: z.array(z.union([MenuItemSchema, ImageNodeSchema]))
}).transform(({children, ...item}) => {
    const links = children.filter(child => 'id' in child);
    if (links.length === children.length) return {...item, children: links};

    const dropdownImages = children.flatMap(child => 'id' in child ? [] : [child.image]);
    return {...item, children: links, dropdownImages};
});

export const WidgetConfigSchema =
    z.object({
        data: z.object({
            items: z.array(TopLevelItemSchema)
        }).strict(),

        settings: z.object({
            theme: ThemeSchema
        }).strict()
    }).strict();

export type SchemaWidgetConfig =
    z.infer<typeof WidgetConfigSchema>;

export function parseConfig(
    input: unknown
): SchemaWidgetConfig {
    return WidgetConfigSchema.parse(input);
}

export function normalizeOptionalFields<
    T extends Record<string, unknown>,
    K extends keyof T
>(
    data: T,
    optionalFields: K[]
): Omit<T, K> {

    const result = { ...data };

    for (const field of optionalFields) {
        if (result[field] === undefined) {
            delete result[field];
        }
    }

    return result;
}