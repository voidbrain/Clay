import { bootstrapApplication } from '@angular/platform-browser';
import { ClayAgentExample } from './agent-example';
import { ClayCompare } from './compare';
import { ClayList } from './list';
import { ClayOpen } from './open';

// /?compare is the compare view (F-001-T04, npm run clay:compare), /?agent the Claude prompt's example (F-004-T03);
// /?list the first page (F-022-T01, where a server with a settings file sends /); every other address is the mock viewer.
const asked = new URLSearchParams(location.search);
if (asked.has('compare')) {
  document.body.replaceChildren(document.createElement('clay-compare'));
  bootstrapApplication(ClayCompare).catch((err) => console.error(err));
} else if (asked.has('agent')) {
  document.body.replaceChildren(document.createElement('clay-agent-example'));
  bootstrapApplication(ClayAgentExample).catch((err) => console.error(err));
} else if (asked.has('list')) {
  document.body.replaceChildren(document.createElement('clay-list'));
  bootstrapApplication(ClayList).catch((err) => console.error(err));
} else {
  bootstrapApplication(ClayOpen).catch((err) => console.error(err));
}
