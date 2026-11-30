import { Role } from '../models/index.js';
import { DEFAULT_ROLES } from './permissions.js';

export async function seedDefaultRoles() {
  for (const role of DEFAULT_ROLES) {
    await Role.updateOne(
      { name: role.name },
      { $setOnInsert: role },
      { upsert: true }
    );
  }
  await Role.updateOne({name:'Organisation Administrator'},{$addToSet:{permissions:{$each:['organisations.manage','organisations.members.manage']}}});
}
