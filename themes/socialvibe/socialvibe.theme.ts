// The socialvibe theme. `astryx experimental theme editor` wrote this file once and never changes it again.
// The checked settings live in socialvibe.settings.json and the generated socialvibe.settings.ts;
// change them with `astryx experimental theme editor set socialvibe ...`. Add your own changes below: they win over the settings.
import {defineTheme} from '@astryxdesign/core/theme';
import {socialvibeSettings} from './socialvibe.settings';

export const socialvibeTheme = defineTheme({
  extends: socialvibeSettings,
  name: 'socialvibe',
});
