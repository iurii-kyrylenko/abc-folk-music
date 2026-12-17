export interface GenerateInput {
    prompt: string;
    max_new_tokens?: number;
    temperature?: number;
    top_k?: number;
    seed?: string;
}
