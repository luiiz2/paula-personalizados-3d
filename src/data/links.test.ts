import { describe, expect, it } from 'vitest';
import { WHATSAPP_MESSAGE, buildCategoryWhatsappUrl, buildWhatsappUrl, links } from './links';

describe('commercial links', () => {
  it('builds a WhatsApp URL with the approved general message', () => {
    const url = new URL(buildWhatsappUrl('5583988513243', WHATSAPP_MESSAGE));
    const approvedMessage =
      'Olá! Conheci a Paula Personalizados 3D pelo site e gostaria de criar um personalizado. Pode me ajudar?';

    expect(url.origin).toBe('https://wa.me');
    expect(url.pathname).toBe('/5583988513243');
    expect(url.searchParams.get('text')).toBe(approvedMessage);
    expect(links.whatsapp).toBe(url.toString());
  });

  it('builds a category-specific WhatsApp URL', () => {
    const url = new URL(buildCategoryWhatsappUrl('Luminárias & Placas 3D'));
    expect(url.origin).toBe('https://wa.me');
    expect(url.pathname).toBe('/5583988513243');
    expect(url.searchParams.get('text')).toContain('Luminárias & Placas 3D');
  });
});
