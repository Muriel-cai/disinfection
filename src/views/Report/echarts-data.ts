import { EChartsOption } from 'echarts'
import { EChartsOption as EChartsWordOption } from 'echarts-wordcloud'
export const colorArr: string[] = [
  '#05861C',
  '#f56b6d',
  '#F584F5',
  '#ffd351',
  '#765deb',
  '#8EDA4D',
  '#46AED5',
  '#FF9742',
  '#B800AE',
  '#914910',
  '#ffd351',
  '#3862d8',
  '#00D39B',
  '#E1E032',
  '#009A17',
  '#275F73',
  '#F2A5BD'
]

export const lineOptions: EChartsOption = {
  title: {
    text: '',
    left: 'center'
  },
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  grid: {
    top: 20,
    left: 50,
    right: 20,
    bottom: 20
  },
  xAxis: {
    type: 'category',
    data: [],
    axisTick: {
      alignWithLabel: true
    }
  },
  yAxis: {
    type: 'value'
  },
  series: [
    {
      name: '',
      data: [],
      type: 'line',
      animationDuration: 2800,
      animationEasing: 'cubicInOut'
    }
  ]
}

export const barOptions: EChartsOption = {
  title: {
    text: '',
    left: 'center'
  },
  tooltip: {
    trigger: 'axis',
    axisPointer: {
      type: 'shadow'
    }
  },
  grid: {
    top: 20,
    left: 50,
    right: 20,
    bottom: 20
  },
  xAxis: {
    type: 'category',
    data: [],
    axisTick: {
      alignWithLabel: true
    }
  },
  yAxis: {
    type: 'value'
  },
  series: [
    {
      name: '',
      data: [],
      type: 'bar'
    }
  ]
}
