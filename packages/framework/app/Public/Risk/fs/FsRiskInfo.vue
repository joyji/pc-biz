<template>
    <component :is="render"></component>
</template>
  
<script setup lang="jsx">
    import CreditLink3024cpws from "../fs/CreditLink3024cpws.vue";
    import HfBreakPromise from "../hf/HfBreakPromise.vue";
    import HfAdministrativeViolation from "../hf/HfAdministrativeViolation.vue";
    import HfJudgementDocement from "../hf/HfJudgementDocement.vue";
    import HfLimitExit from "../hf/HfLimitExit.vue";
    import HfLimitHignConsumption from "../hf/HfLimitHignConsumption.vue";
    import HfFinalCase from "../hf/HfFinalCase.vue";
    import HfJudgementFlow from "../hf/HfJudgementFlow.vue";
    import HfOwingTaxes from "../hf/HfOwingTaxes.vue";
    import HfTaxAnomaly from "../hf/HfTaxAnomaly.vue";
    import HfCrimeSearch from "../hf/HfCrimeSearch.vue";
    
    import HfLawXpFuzzy from "../hf/HfLawXpFuzzy.vue";
import { Fieldset } from "@amix/components";
    
    const props = defineProps(["param", "readOnly","custId","custName","idNo","relaReportId","cpws","zxgg","shixin","ktgg","fygg","sifacdk","ajlc","bgt","pmgg"]);
    console.log("---props", props);

    const render = () => {
        return (
        <div>
            <Fieldset legend={"法诉详情"}>
            <Fieldset legend={"裁判文书"} showArrow={true}>
                <CreditLink3024cpws
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    custId={props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}
                    entryId={props.cpws}
                />
            </Fieldset>
        </Fieldset>
        </div>
        );
    };
</script>
<style lang="less"></style>
  