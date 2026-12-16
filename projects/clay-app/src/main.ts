import { bootstrapApplication } from '@angular/platform-browser';
import { ClayCompare } from './compare';
import { ClayOpen } from './open';

// /?compare is the compare view (F-001-T04, npm run clay:compare); every other address is the mock viewer.
if (new URLSearchParams(location.search).has('compare')) {
  document.body.replaceChildren(document.createElement('clay-compare'));
  bootstrapApplication(ClayCompare).catch((err) => console.error(err));
} else {
  bootstrapApplication(ClayOpen).catch((err) => console.error(err));
}
