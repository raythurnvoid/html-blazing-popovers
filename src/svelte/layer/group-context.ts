// The group's label id setter, so a label inside a group can name its group.
export const LAYER_GROUP_CONTEXT = Symbol("LayerGroupContext");

export type LayerGroupContext = (id: string | null) => void;
