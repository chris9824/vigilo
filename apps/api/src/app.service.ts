import { Injectable } from "@nestjs/common";
import { RiskLevel } from "@vigilo/shared";

@Injectable()
export class AppService {
  getHealth() {
    return {
      status: "ok",
      service: "vigilo-api",
      riskLevels: Object.values(RiskLevel),
    };
  }
}
