<template>
  <component :is="render"></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";
import CollContractList from "./CollContractList";

const props = defineProps(["payer", "payerName"]);
const _this = getCurrentInstance().proxy;

const formReady = async (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setValue('payerName', props.payerName);
};

const render = () => {
  return (
    <div>
      <div>
        <Fieldset legend="逾期基本信息">
          <DetailInfo dataFormId="collection-PayerOverdueInfo"
            formReady={formReady}
            params={{ payer: props.payer }}
            reading={true}
            contextPath="after"
          />
        </Fieldset>
      </div>

      <div>
        <CollContractList
          payer={props.payer}
        />
      </div>
    </div>
  );
};
</script>
