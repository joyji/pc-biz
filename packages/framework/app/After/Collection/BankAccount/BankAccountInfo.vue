<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["id"]);

const _this = getCurrentInstance().proxy;
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setItemOnChange('cityId', (value) => cityIdChange(value));
};


const cityIdChange = (value) => {
  if (!value) {
    _this.voinfo.setValue("provinceId", null);
  }
}

const save = () => {
  return new Promise((resolve, reject) => {
    _this.voinfo
      .saveData()
      .then((res) => {
        resolve && resolve(res);
      })
      .catch((e) => {
        reject && reject(e);
      });
  });
};

const getData = () => {
  return _this.voinfo.getData()
}

const render = () => {
  return (
    <div>
      <DetailInfo dataFormId="collection-BankAccountInfo" formReady={formReady} contextPath="after"
        params={{ id: props.id }} />
    </div>
  );
};
defineExpose({ save, getData });
</script>
