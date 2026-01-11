import { addAlert, getElement } from "./confirm_store";
import type { ConfirmInput } from "./types";

export async function confirm(input: string | ConfirmInput): Promise<boolean | null> {
  console.log(input)
  console.log(typeof input)
  if (typeof input !== 'string' && !input.id) {
    const containerId = await getElement()
    const result = await addAlert({ ...input, id: containerId });
    return result;
  } else if (typeof input === 'string') {
    const containerId = await getElement()
    const result = await addAlert({ message: input, id: containerId });
    return result;
  } else if (input.id) {
    const result = await addAlert(input);
    return result;
  } else {
    return null
  }
}