<template>
    <component :is="render"></component>
</template>
  
<script setup lang="jsx">
    import HfExecutiveDisclosure from "../hf/HfExecutiveDisclosure.vue";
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

    
    const props = defineProps(["param", "readOnly","custId","custName","idNo","relaReportId"]);
    console.log("---props", props);
    
    const render = () => {
        return (
        <div>
            <Fieldset legend={"汇法网风险排查（精确信息）"}>
            <Fieldset legend={"执行公开排查"} showArrow={true}>
                <HfExecutiveDisclosure
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    custId={props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}
                />
            </Fieldset>
            <Fieldset legend={"失信被执行人排查"} showArrow={true}>
            <HfBreakPromise
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    custId={props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"行政违法排查"} showArrow={true}>
                <HfAdministrativeViolation
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    custId={props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"民商事裁判文书排查"} showArrow={true}>
                <HfJudgementDocement
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    custId={props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"限制出入境排查"} showArrow={true}>
                <HfLimitExit
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    custId={props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"限制高消费排查"} showArrow={true}>
                <HfLimitHignConsumption
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    custId={props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"终本案件排查"} showArrow={true}>
                <HfFinalCase
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    custId={props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"民商事审判流程排查"} showArrow={true}>
                <HfJudgementFlow
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    custId={props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"欠税排查"} showArrow={true}>
                <HfOwingTaxes
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    custId={props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"纳税非正常户排查"} showArrow={true}>
                <HfTaxAnomaly
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    custId={props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"罪犯及嫌疑人排查"} showArrow={true}>
                <HfCrimeSearch
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    custId={props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
        </Fieldset>
        <Fieldset legend={'汇法网风险排查（非精全量信息）'}>
            <Fieldset legend={"执行公开排查"} showArrow={true}>
                <HfLawXpFuzzy
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    typeContent='zhixing'
                    custId= {props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"失信被执行人排查"} showArrow={true}>
                <HfLawXpFuzzy
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    typeContent='shixin'
                    custId= {props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"行政违法排查"} showArrow={true}>
                <HfLawXpFuzzy
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    typeContent='weifa'
                    custId= {props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"民商事裁判文书排查"} showArrow={true}>
                <HfLawXpFuzzy
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    typeContent='caipan'
                    custId= {props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"限制出入境排查"} showArrow={true}>
                <HfLawXpFuzzy
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    typeContent='xianchu'
                    custId= {props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"限制高消费排查"} showArrow={true}>
                <HfLawXpFuzzy
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    typeContent='xiangao'
                    custId= {props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"终本案件排查"} showArrow={true}>
                <HfLawXpFuzzy
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    typeContent='zhongben'
                    custId= {props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"民商事审判流程排查"} showArrow={true}>
                <HfLawXpFuzzy
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    typeContent='shenpan'
                    custId= {props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"欠税排查"} showArrow={true}>
                <HfLawXpFuzzy
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    typeContent='qianshui'
                    custId= {props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"纳税非正常户排查"} showArrow={true}>
                <HfLawXpFuzzy
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    typeContent='feizheng'
                    custId= {props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}

                />
            </Fieldset>
            <Fieldset legend={"罪犯及嫌疑人排查"} showArrow={true}>
                <HfLawXpFuzzy
                    procId={props.param?.procId}
                    readOnly={props.readOnly}
                    typeContent='zuifan'
                    custId= {props.custId}
                    custName={props.custName}
                    idNo={props.idNo}
                    relaReportId={props.relaReportId}


                />
            </Fieldset>
        </Fieldset>
        </div>
        );
    };
</script>
<style lang="less"></style>
  