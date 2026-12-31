import { View, host, mount } from 'nsh'
import { HomeBoard } from '../../gallery/HomeBoard'
import { applyPreset } from '../../gallery/themes'
import type { Palette } from '../../../docs/dashboard'

applyPreset(host.params.palette as Palette)
mount(() => (
  <View class="flex-1 p-4 bg-background">
    <HomeBoard width={1120} onNavigate={() => {}} onBrowse={() => {}} />
  </View>
))
