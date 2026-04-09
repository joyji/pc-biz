<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
const props = defineProps(["id", "contractId", "corpId", "followHandId"]);

const _this = getCurrentInstance().proxy;

const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setValue("collBasicInfoId", props.id);
  _this.voinfo.setValue("followHandId", props.followHandId);
  _this.$rest.get(`/collection/case/getAssistRole/${props.id}/${props.followHandId}`, {}, null, 'after').then(results => {
    if (results.length > 0) {
      _this.voinfo.setItemDict('roleId', () => results.map((item, index, arr) => {
        return {
          code: item.roleId,
          name: item.roleName
        };
      }));
    }
  });
  _this.voinfo.setItemOnChange('roleId', (value) => roleChange(value));
};

const roleChange = (value) => {
  _this.voinfo.setValue("userId", null);
  _this.voinfo.setItemDict('userId', []);
  if (value) {
    _this.$rest.get(`/collection/case/getAssistUser/${value}/${props.contractId}/${props.corpId}`, {}, null, 'after').then(results => {
      if (results.length > 0) {
        _this.voinfo.setItemDict('userId', () => results.map((item, index, arr) => {
          return {
            code: item.userId,
            name: item.userName
          };
        }));
      }
    });
  }
}

const save = (modal) => {
  return new Promise((resolve, reject) => {
    _this.voinfo
      .saveData()
      .then(() => {
        _this.$Notify.success('协催成功！')
        modal.close()
      })
      .catch((e) => {
        _this.$Message.error(e.message);
        reject && reject(e);
      });
  });
};

const render = () => {
  return (
    <div>
      <DetailInfo dataFormId="collection-AssistCollInfo" saveMessageEnable={false} contextPath="after"
        formReady={formReady} />
    </div>
  );
};
defineExpose({ save });
</script>