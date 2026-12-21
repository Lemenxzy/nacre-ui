import { host, mount } from 'nsh'
import { TOUCH } from 'nacre-ui'
import { DesktopGallery } from './gallery/DesktopGallery'
import { TouchGallery } from './gallery/TouchGallery'
import { applyInitialLocale } from './gallery/lang'
import { applyInitialTheme } from './gallery/themes'

applyInitialLocale(host.params.lang)
applyInitialTheme()
mount(TOUCH ? TouchGallery : DesktopGallery)
