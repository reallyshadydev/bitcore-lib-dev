declare module 'bitcore-lib-dev' {
  export namespace Networks {
    function get(name: string): any;
    const livenet: any;
    const testnet: any;
  }
  export class HDPrivateKey {
    constructor(xprv: string);
    derive(path: string): any;
    readonly publicKey: any;
  }
  export class Address {
    constructor(publicKey: any, network?: any);
    toString(): string;
  }
}

