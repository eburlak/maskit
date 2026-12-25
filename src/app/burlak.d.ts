declare module 'burlak' {
  export namespace DOM {
    function create(
      tag: string,
      props?: Record<string, string | number> | null,
      html?: string | null,
      children?: Element | Element[] | null
    ): HTMLElement;
    function remove(element: Element): void;
  }

  export namespace Cookie {
    function set(name: string, value: string, days: number): void;
  }

  export namespace Url {
    function get(key: string, url?: string): string | undefined;
    function set(props: {
      params: Record<string, string | number>;
      url?: string;
      pushState?: boolean;
    }): string;
  }

  export namespace Random {
    function range(min?: number, max?: number): number;
  }

  export namespace Text {
    function scramble(element: Element, options?: { text?: string }): () => void;
  }

  export namespace Date {
    function format(date: globalThis.Date, format: string): string;
  }

  export namespace Chart {
    type TSlice = { label: string; value: number; color?: string };

    class Donut {
      constructor(props: {
        element: HTMLCanvasElement;
        data: TSlice[];
        settings?: object;
      });
      setData(data: TSlice[]): void;
      setSettings(settings?: object): void;
    }
  }

  export class InView {
    constructor(
      target: string,
      options: {
        in?: (element: Element) => void;
        offset?: number | { top?: number; bottom?: number };
      }
    );
  }

  export class Emitter {
    on(name: string, callback: () => void): void;
    publish(name: string): void;
  }
}
