export default {
  data() {
    return {
      tableHeight: '200px',
      tableHeight2: '200px'
    }
  },
  mounted() {
    this.getAutoHeight()
    setTimeout(() => {
      this.getAutoHeight()
    }, 200)
    const self = this
    window.onresize = function () {
      self.getAutoHeight()
    }
  },
  methods: {
    /**
     * 获取自动高度
     */
    getAutoHeight() {
      this.$nextTick(() => {
        const $listTable = this.$refs.listTable
        const $listTable2 = this.$refs.listTable2
        if ($listTable && $listTable.$el.offsetParent !== null) {
          this.tableHeight = $listTable.$el.parentElement.clientHeight + 'px'
        }
        if ($listTable2) {
          this.tableHeight2 = $listTable2.$el.parentElement.clientHeight + 'px'
        }
      })
    }
  }
}
