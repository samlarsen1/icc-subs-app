/** Links from WhatsApp open the website. The store apps will need their own version of this. */
export const hasInvite = () => false;
export const takeInvite = (): string | undefined => undefined;
export const site: string | undefined = undefined;
export const copyText = (_text: string): Promise<void> =>
  Promise.reject(new Error('Copying is not available here yet.'));
