// One catalog for API validation and both clients, organized by domain.
import sustainability from './sustainability.json' with { type: 'json' };
import marketplace from './marketplace.json' with { type: 'json' };
import campus from './campus.json' with { type: 'json' };
import operations from './operations.json' with { type: 'json' };
import community from './community.json' with { type: 'json' };
import rewards from './rewards.json' with { type: 'json' };
import account from './account.json' with { type: 'json' };
import administration from './administration.json' with { type: 'json' };
import information from './information.json' with { type: 'json' };

export default [
  ...sustainability,
  ...marketplace,
  ...campus,
  ...operations,
  ...community,
  ...rewards,
  ...account,
  ...administration,
  ...information,
];
