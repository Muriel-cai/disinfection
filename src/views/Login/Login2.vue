<script setup lang="ts">
import { LoginForm } from './components'
import { useDesign } from '@/hooks/web/useDesign'

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('login')
</script>

<template>
  <div
    :class="prefixCls"
    class="h-[100%] relative <xl:bg-v-dark <sm:px-10px <xl:px-10px <md:px-10px"
  >
    <div class="relative" :class="`${prefixCls}_main`">
      <div class="fixed top-50px left-50px">
        <img src="@/assets/imgs/zhnlogo.png" key="1" alt="" class="w-205px h-69px" />
      </div>
      <div class="flex mx-auto h-full items-center">
        <div :class="`${prefixCls}_con flex relative `">
          <div :class="`${prefixCls}_con-itemleft relative`">
            <img src="@/assets/imgs/loginLogo.png" key="1" alt="" class="w-300px" />
          </div>
          <div class="flex-1 py-30px px-80px <sm:p-10px relative">
            <div class="flex justify-center items-center text-white justify-center pt-40px">
              <img src="@/assets/imgs/zhnlogo.jpg" alt="" class="w-205px h-69px" />
              <div class="flex justify-end items-center space-x-10px"> </div>
            </div>
            <div
              class="flex items-center m-auto mt-30px w-[100%] @2xl:max-w-500px @xl:max-w-500px @md:max-w-500px @lg:max-w-500px"
            >
              <LoginForm class="p-20px h-auto m-auto <xl:(rounded-3xl light:bg-white)" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
@prefix-cls: ~'@{namespace}-login';

.@{prefix-cls} {
  &_main {
    position: relative;
    width: 100%;
    height: 100%;
    background: url('@/assets/imgs/bg.png') repeat top center;
  }

  &_con {
    width: 800px;
    height: 500px;
    margin: 0 auto;
    background: #fff;
  }
}
</style>
