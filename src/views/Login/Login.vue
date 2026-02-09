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
        <!-- <img src="@/assets/imgs/logoImg.png" key="1" alt="" class="w-196px h-47px" /> -->
        <!-- <img src="@/assets/imgs/zhnlogo.png" key="1" alt="" class="w-205px h-69px" /> -->
      </div>
      <div class="flex mx-auto h-full items-center">
        <div :class="`${prefixCls}_con-itemleft relative`" class="w-[60%] flex justify-center">
          <img
            src="@/assets/imgs/loginBg.png"
            alt=""
            class="w-[80%] @2xl:max-w-[85%] @xl:max-w-[80%] @md:max-w-[75%] @lg:max-w-[80%] ml-[5%] mb-10px"
          />
        </div>
        <div :class="`${prefixCls}_con flex relative `">
          <!-- <div :class="`${prefixCls}_con-itemleft relative`">
            <img src="@/assets/imgs/loginLogo.png" key="1" alt="" class="w-300px" />
          </div> -->
          <div class="flex-1 py-30px px-60px <sm:p-10px relative">
            <div class="flex justify-center items-center text-white justify-center pt-40px">
              <!-- <img src="@/assets/imgs/logoImg.png" alt="" class="w-196px h-47px" /> -->
              <!-- <img src="@/assets/imgs/zhnlogo.png" key="1" alt="" class="w-205px h-69px" /> -->
              <p :class="`${prefixCls}_con_title`">智能净化监测平台</p>
              <div class="flex justify-end items-center space-x-10px"> </div>
            </div>
            <div
              class="flex items-center m-auto mt-30px w-[100%] @2xl:max-w-500px @xl:max-w-400px @md:max-w-400px @lg:max-w-400px"
            >
              <LoginForm class="h-auto m-auto <xl:(rounded-3xl light:bg-white)" />
            </div>
            <div class="flex justify-center items-center text-white justify-center pt-10px">
              <p class="relative" :class="`${prefixCls}_support`">技术支持 中海能装备有限公司</p>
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
    background-size: cover;
  }

  &_con {
    width: 400px;
    height: 500px;
    margin: 0 auto;
    background: #fff;
    // position: absolute;
    // right: 150px;
    // top: 50%;
    // margin-top: -250px;
    &_title {
      font-family: PingFangSC-Semibold;
      font-size: 30px;
      font-weight: 600;
      color: rgba(0, 0, 0, 0.85);
      text-align: center;
    }
  }

  &_support {
    font-size: 14px;
    color: rgba(0, 0, 0, 0.3);

    &::before {
      position: absolute;
      top: 50%;
      left: -46px;
      width: 38px;
      height: 1px;
      background: rgba(0, 0, 0, 0.3);
      content: '';
    }

    &::after {
      position: absolute;
      top: 50%;
      right: -46px;
      width: 38px;
      height: 1px;
      background: rgba(0, 0, 0, 0.3);
      content: '';
    }
  }
}
</style>
