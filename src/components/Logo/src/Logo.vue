<script setup lang="ts">
import { ref, watch, computed, onMounted, unref } from 'vue'
import { useAppStore } from '@/store/modules/app'
import { useDesign } from '@/hooks/web/useDesign'
import { useCache } from '@/hooks/web/useCache'
import logoImg from '@/assets/imgs/logoImg.png'
const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('logo')

const appStore = useAppStore()

const show = ref(true)

// const title = computed(() => appStore.getTitle)
const title = '智能净化监测平台'

const layout = computed(() => appStore.getLayout)

const collapse = computed(() => appStore.getCollapse)

const { wsCache } = useCache()
// const homePicUrl = ref(wsCache.get(appStore.getUserInfo).homePicUrl)
// const homePicMinUrl = ref(wsCache.get(appStore.getUserInfo).homePicMinUrl)

const homePicUrl = ref(logoImg)
onMounted(() => {
  if (unref(collapse)) show.value = false
})

watch(
  () => collapse.value,
  (collapse: boolean) => {
    if (unref(layout) === 'topLeft' || unref(layout) === 'cutMenu') {
      show.value = true
      return
    }
    if (!collapse) {
      setTimeout(() => {
        show.value = !collapse
      }, 400)
    } else {
      show.value = !collapse
    }
  }
)

watch(
  () => layout.value,
  (layout) => {
    if (layout === 'top' || layout === 'cutMenu') {
      show.value = true
    } else {
      if (unref(collapse)) {
        show.value = false
      } else {
        show.value = true
      }
    }
  }
)
</script>

<template>
  <router-link
    :class="[
      prefixCls,
      layout !== 'classic' ? `${prefixCls}__Top` : '',
      'flex justify-center my-10px !h-[var(--logo-height)-7px] items-center cursor-pointer relative',
      'dark:bg-[var(--el-bg-color)]'
    ]"
    to="/"
  >
    <img
      :src="homePicUrl"
      class="w-[calc(var(--logo-height)-7px)] h-[calc(var(--logo-height))px)]"
    />
    <div
      v-if="show"
      :class="[
        'ml-10px text-20px font-600',
        {
          'text-[var(--logo-title-text-color)]': layout === 'classic',
          'text-[var(--top-header-text-color)]':
            layout === 'topLeft' || layout === 'top' || layout === 'cutMenu'
        }
      ]"
    >
      {{ title }}
    </div>
  </router-link>
</template>
