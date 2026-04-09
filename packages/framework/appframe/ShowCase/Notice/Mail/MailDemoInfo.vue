<template>
  <div>
    <DetailInfo
        :dataReady="handleDataReady"
        :formReady="handleFormReady"
        dataFormId="demo-MailDemoInfo"
    />
  </div>
</template>

<script>


let _this  = getCurrentInstance().proxy
export default {
  props: {
    formReady: {
      type: Function,
      default: () => {
      }
    },
    dataReady: {
      type: Function,
      default: () => {
      }
    },
  },
  data() {
    return {
      voInfo: null
    }
  },
  methods: {
    handleFormReady(voInfo) {
      _this.voInfo = voInfo;
      props.formReady?.(voInfo);
    },
    handleDataReady(voInfo) {
      _this.voInfo = voInfo;
      props.dataReady?.(voInfo);
    }
  },
}
</script>

<style scoped>

</style>
