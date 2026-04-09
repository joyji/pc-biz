<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["param", 'readOnly']);
const _this = getCurrentInstance().proxy;

const role = ref('');
const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
};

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
const saveValidate = () => {
  return new Promise((resolve, reject) => {
    _this.voinfo
        .saveWithoutValidate()
        .then((res) => {
          resolve && resolve(res);
        })
        .catch((e) => {
          reject && reject(e);
        });
  });
};
const getData = () => {
  return _this.voinfo.getData();
};

const getVoinfo = () => {
  return _this.voinfo;
};




const render = () => {
  return (
    <div>
      <DetailInfo dataFormId="inpection-CollConFirmInfo"
        contextPath="after"
        reading={props.readOnly}
        params={{
          id: props.param.ObjectId
        }}
        formReady={formReady}
      />
    </div>
  );
};
defineExpose({ save,getData,getVoinfo, saveValidate });
</script>
