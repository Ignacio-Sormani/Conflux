import Big from "big.js";

export abstract class ServiceComponent {
  constructor(
    public id: string,
    public name: string,
    public description?: string
  ) {}

  abstract calculatePrice(): Big;
}

export class Service extends ServiceComponent {
  constructor(id: string, name: string, private price: number, description?: string) {
    super(id, name, description);
  }

  calculatePrice() {
    return new Big(this.price);
  }
}

export class Pack extends ServiceComponent {
  constructor(
    id: string,
    name: string,
    private discount: number,
    private components: ServiceComponent[],
    description?: string
  ) {
    super(id, name, description);
  }

  calculatePrice() {
    let total = new Big(0);
    for (const component of this.components) {
      total = total.plus(component.calculatePrice());
    }
    return total.times(100 - this.discount).div(100);
  }
}

interface ServiceData {
  id: string;
  name: string;
  description?: string;
  price: number;
}

interface PackData {
  id: string;
  name: string;
  description?: string;
  discount: number;
  componentIds: string[];
}

export function buildServiceTree(services: ServiceData[], packs: PackData[]) {
  const components = new Map<string, ServiceComponent>();

  for (const service of services) {
    components.set(
      service.id,
      new Service(service.id, service.name, service.price, service.description)
    );
  }

  for (const pack of packs) {
    const children = pack.componentIds.map((id) => {
      const child = components.get(id);
      if (!child) throw new Error(`Pack ${pack.id} includes unknown component ${id}`);
      return child;
    });
    components.set(
      pack.id,
      new Pack(pack.id, pack.name, pack.discount, children, pack.description)
    );
  }

  return components;
}
