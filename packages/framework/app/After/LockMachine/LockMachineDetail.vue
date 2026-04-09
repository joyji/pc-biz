<template>
  <component :is="render"></component>
</template>

<script lang="jsx" setup>

import LockMachineCodeList from "./LockMachineCodeList";
import LockMachineBasicInfo from "./LockMachineBasicInfo";

const _this = getCurrentInstance().proxy;

const props = defineProps(["id"]);
const basicInfoSaveData = () => {
  return new Promise((resolve, reject) => {
    _this.basicInfo.saveData()
      .then((res) => {
        resolve && resolve(res);
      })
      .catch((e) => {
        reject && reject(e);
      });
  });
};

_this.roId = props.id;
const render = () => {
  const param = {
    id: props.id,
    basicInfoSaveData,
  };
  return (
    <div>
      <div>
        <Fieldset legend="基本信息">
          <LockMachineBasicInfo ref={instance => _this.basicInfo = instance}
            id={props.id}
            readOnly={false}
          />
        </Fieldset>
      </div>

      <div>
        <Fieldset legend="锁机码信息" >
          <LockMachineCodeList
            param={param}
          />
        </Fieldset>
      </div>
    </div>
  );
};
defineExpose({
});
</script>
