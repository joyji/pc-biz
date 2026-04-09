<template>
  <component :is="renderTdReport"/>
</template>
<script lang="jsx" setup>
import {Fieldset, Iframe} from "@amix/components";


let _this  = getCurrentInstance().proxy
const onLoad = (instance) => {
  // 必须要在相同的域下执行
  const fuc = instance &&
      instance.contentWindow &&
      instance.contentWindow.$ &&
      instance.contentWindow.$.showReport;
  // 参考数据
  _this.data = [{
    "success": true,
    "id": "WF2017122114383015567305",
    "result_desc": {
      "INFOANALYSIS": {
        "address_detect": {
          "bank_card_address": langData.base.appframe.showCase.beiJingMunicipalConstructionBank,
          "true_ip_address": langData.base.appframe.showCase.LAN,
          "mobile_address": langData.base.appframe.showCase.beiJing,
          "cell_address": langData.base.appframe.showCase.beiJingZhongGuanCun,
          "id_card_address": langData.base.appframe.showCase.liaoNingProvinceManchuAutonomousCounty
        },
        "geoip_info": {
          "proxy_info": [{"proxyProtocol": "L2TP", "port": "8088", "proxyType": "VPN"}],
          "latitude": 42.36679,
          "position": langData.base.appframe.showCase.cambridgeMassachusetts,
          "longitude": -71.10601
        },
        "device_info": {
          "deviceType": "Mac",
          "fpVersion": "3.0.9",
          "appOs": "web",
          "deviceId": "3634b931-95e5-47b9-ad40a-2882a6e74e5",
          "tokenId": "681e3b10740ef8be06313224ea83c3b8",
          "screenRes": "1440^^900^^-^^-",
          "languageRes": "zh-CN^^zh-CN,zh,en,ja,zh-TW^^-^^-^^-",
          "referer": "http://www.json.cn/#",
          "canvas": "e829b2a1468bc3561ec6abb045528fcc",
          "cookieEnabled": true,
          "acceptEncoding": "gzip, deflate",
          "os": "Mac OS",
          "flashEnabled": true,
          "screen": "1440^^900",
          "timeZone": 480,
          "userAgent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_11_6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/61.0.3163.100 Safari/537.36",
          "pluginListHash": "af8faeb4a1b76191acc64218eff72766",
          "browserType": "chrome",
          "accept": "*/*",
          "webDebuggerStatus": true,
          "acceptLanguage": "zh-CN,zh;q=0.8,en;q=0.6,ja;q=0.4,zh-TW;q=0.2",
          "enabledJs": true,
          "browser": "chrome",
          "browserVersion": "61.0.3163.100",
          "fontListHash": "-",
          "trueIp": "10.57.241.167",
          "smartId": "s_e7d5242b078291f76896b056846c5866"
        },
        "geotrueip_info": {"latitude": 0, "position": langData.base.appframe.showCase.LAN, "longitude": 0}
      },
      "ANTIFRAUD": {
        "output_fields": {"antifraud_decision": "Reject", "antifraud_model_score": 80},
        "final_score": 611,
        "risk_items": [{
          "rule_id": 714622,
          "score": 10,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idCardOwnershipStatusInHighRiskIsConcentrated,
          "risk_detail": [{
            "description": langData.base.appframe.showCase.whetherACustomList,
            "type": "custom_list",
            "high_risk_areas": [langData.base.appframe.showCase.hangzhouCityZhejiangProvince]
          }]
        }, {
          "rule_id": 714650,
          "score": 80,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idCourtFaithlessList,
          "risk_detail": [{
            "hit_type_display_name": langData.base.appframe.showCase.idCardNumber,
            "fraud_type_display_name": langData.base.appframe.showCase.courtFaithless + langData.base.appframe.showCase.courtFaithless + langData.base.appframe.showCase.courtFaithless,
            "description": langData.base.appframe.showCase.idCourtFaithlessList,
            "court_details": [{
              "value": "330100190001019996",
              "fraud_type": "court",
              "fraud_type_display_name": langData.base.appframe.showCase.courtFaithless,
              "executed_name": langData.base.appframe.showCase.leeTest,
              "age": "41",
              "gender": langData.base.appframe.showCase.male,
              "province": langData.base.appframe.showCase.huNan,
              "case_date": langData.base.appframe.showCase.year,
              "execute_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "term_duty": langData.base.appframe.showCase.theDefendantToRepayLoan,
              "execute_subject": "25215",
              "execute_status": langData.base.appframe.showCase.caseHasBeen,
              "evidence_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "carry_out": langData.base.appframe.showCase.allDidNotFulfil,
              "specific_circumstances": langData.base.appframe.showCase.otherPerformanceAbilityAndRefuseFulfillItsObligationsDetermineBindLegalDocuments,
              "execute_code": langData.base.appframe.showCase.firstFourZaiZhongZiEquilibriumMethodInPeople,
              "case_code": langData.base.appframe.showCase.xiang,
              "evidence_time": 1159174064000
            }, {
              "value": "330100190001019996",
              "fraud_type": "court",
              "fraud_type_display_name": langData.base.appframe.showCase.courtFaithless,
              "executed_name": langData.base.appframe.showCase.leeTest,
              "age": "41",
              "gender": langData.base.appframe.showCase.male,
              "province": langData.base.appframe.showCase.huNan,
              "case_date": langData.base.appframe.showCase.year,
              "execute_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "term_duty": langData.base.appframe.showCase.theDefendantToRepayLoan,
              "execute_subject": "25215",
              "execute_status": langData.base.appframe.showCase.caseHasBeen,
              "evidence_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "carry_out": langData.base.appframe.showCase.allDidNotFulfil,
              "specific_circumstances": langData.base.appframe.showCase.otherPerformanceAbilityAndRefuseFulfillItsObligationsDetermineBindLegalDocuments,
              "execute_code": langData.base.appframe.showCase.firstFourZaiZhongZiEquilibriumMethodInPeople,
              "case_code": langData.base.appframe.showCase.xiang,
              "evidence_time": 1159174064000
            }, {
              "value": "330100190001019996",
              "fraud_type": "court",
              "fraud_type_display_name": langData.base.appframe.showCase.courtFaithless,
              "executed_name": langData.base.appframe.showCase.leeTest,
              "age": "41",
              "gender": langData.base.appframe.showCase.male,
              "province": langData.base.appframe.showCase.huNan,
              "case_date": langData.base.appframe.showCase.year,
              "execute_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "term_duty": langData.base.appframe.showCase.theDefendantToRepayLoan,
              "execute_subject": "25215",
              "execute_status": langData.base.appframe.showCase.caseHasBeen,
              "evidence_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "carry_out": langData.base.appframe.showCase.allDidNotFulfil,
              "specific_circumstances": langData.base.appframe.showCase.otherPerformanceAbilityAndRefuseFulfillItsObligationsDetermineBindLegalDocuments,
              "execute_code": langData.base.appframe.showCase.firstFourZaiZhongZiEquilibriumMethodInPeople,
              "case_code": langData.base.appframe.showCase.xiang,
              "evidence_time": 1159174064000
            }],
            "type": "black_list"
          }]
        }, {
          "rule_id": 714686,
          "score": 80,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idCourtExecutionList,
          "risk_detail": [{
            "hit_type_display_name": langData.base.appframe.showCase.idCardNumber,
            "fraud_type_display_name": langData.base.appframe.showCase.theCourtExecution + langData.base.appframe.showCase.theCourtExecution + langData.base.appframe.showCase.theCourtExecution,
            "description": langData.base.appframe.showCase.idCourtExecutionList,
            "court_details": [{
              "execute_subject": "82770",
              "execute_court": langData.base.appframe.showCase.nananThePeoplesCourt,
              "executed_name": langData.base.appframe.showCase.WJH,
              "case_date": langData.base.appframe.showCase.year,
              "evidence_court": langData.base.appframe.showCase.nananThePeoplesCourt,
              "execute_status": langData.base.appframe.showCase.executing,
              "fraud_type": "courtZhixing",
              "fraud_type_display_name": langData.base.appframe.showCase.theCourtExecution,
              "value": "330100190001019996"
            }, {
              "execute_subject": "82770",
              "execute_court": langData.base.appframe.showCase.nananThePeoplesCourt,
              "executed_name": langData.base.appframe.showCase.WJH,
              "case_date": langData.base.appframe.showCase.year,
              "evidence_court": langData.base.appframe.showCase.nananThePeoplesCourt,
              "execute_status": langData.base.appframe.showCase.executing,
              "fraud_type": "courtZhixing",
              "fraud_type_display_name": langData.base.appframe.showCase.theCourtExecution,
              "value": "330100190001019996"
            }, {
              "execute_subject": "82770",
              "execute_court": langData.base.appframe.showCase.nananThePeoplesCourt,
              "case_date": langData.base.appframe.showCase.year,
              "evidence_court": langData.base.appframe.showCase.nananThePeoplesCourt,
              "execute_status": langData.base.appframe.showCase.executing,
              "fraud_type": "courtZhixing",
              "fraud_type_display_name": langData.base.appframe.showCase.theCourtExecution,
              "value": "330100190001019996"
            }],
            "type": "black_list"
          }]
        }, {
          "rule_id": 714696,
          "score": 105,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idCardACreditOverdueList,
          "risk_detail": [{
            "description": langData.base.appframe.showCase.idCardACreditOverdueList,
            "discredit_times": 6,
            "overdue_details": [{
              "overdue_time": "2016-07",
              "overdue_amount_range": "(10000, 50000]",
              "overdue_day_range": "(60, 90]",
              "overdue_count": 3
            }, {
              "overdue_time": "2016-07",
              "overdue_amount_range": "(10000, 50000]",
              "overdue_day_range": "(60, 90]",
              "overdue_count": 7
            }, {
              "overdue_time": "2016-07",
              "overdue_amount_range": "(1000, 5000]",
              "overdue_day_range": "360+",
              "overdue_count": 2
            }, {
              "overdue_time": "2016-07",
              "overdue_amount_range": "(100000, 500000]",
              "overdue_day_range": "(270, 360]",
              "overdue_count": 1
            }, {
              "overdue_time": "2016-07",
              "overdue_amount_range": "(10000, 50000]",
              "overdue_day_range": "(180, 270]",
              "overdue_count": 5
            }, {"overdue_time": "2016-07", "overdue_day_range": "(60, 90]", "overdue_count": 4}],
            "type": "discredit_count"
          }]
        }, {
          "rule_id": 714702,
          "score": 40,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idIsHighiskWatchList,
          "risk_detail": [{
            "hit_type_display_name": langData.base.appframe.showCase.idCardNumber,
            "fraud_type_display_name": langData.base.appframe.showCase.creditOverdueList,
            "grey_list_details": [{
              "evidence_time": 1159174064000,
              "risk_level": langData.base.appframe.showCase.high,
              "fraud_type": "creditCrack",
              "fraud_type_display_name": langData.base.appframe.showCase.creditOverdueList,
              "value": "330100190001019996"
            }],
            "description": langData.base.appframe.showCase.idIsHighiskWatchList,
            "type": "grey_list"
          }]
        }, {
          "rule_id": 714730,
          "score": 70,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idAVehicleLeasingDefaultList,
          "risk_detail": [{
            "hit_type_display_name": langData.base.appframe.showCase.idCardNumber,
            "fraud_type_display_name": langData.base.appframe.showCase.carRentalDefault,
            "description": langData.base.appframe.showCase.idAVehicleLeasingDefaultList,
            "type": "black_list"
          }]
        }, {
          "rule_id": 714736,
          "score": 40,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idACourtCaseList,
          "risk_detail": [{
            "hit_type_display_name": langData.base.appframe.showCase.idCardNumber,
            "fraud_type_display_name": langData.base.appframe.showCase.courtCase + langData.base.appframe.showCase.courtCase,
            "description": langData.base.appframe.showCase.idACourtCaseList,
            "court_details": [{
              "execute_court": langData.base.appframe.showCase.zijinCountyOfGuangdongProvinceThePeopleCourt,
              "case_code": langData.base.appframe.showCase.firstRiverPurpleMethodOfWord,
              "executed_name": langData.base.appframe.showCase.zhangTest,
              "case_date": langData.base.appframe.showCase,
              "evidence_court": langData.base.appframe.showCase.zijinCountyOfGuangdongProvinceThePeopleCourt,
              "fraud_type": "courtClose",
              "fraud_type_display_name": langData.base.appframe.showCase.courtCase,
              "value": "330100190001019996"
            }, {
              "execute_subject": "30550",
              "execute_court": langData.base.appframe.showCase.zijinCountyOfGuangdongProvinceThePeopleCourt,
              "case_code": langData.base.appframe.showCase.firstRiverPurpleMethodOfWord,
              "executed_name": langData.base.appframe.showCase.zhangTest,
              "case_date": langData.base.appframe.showCase.year,
              "evidence_court": langData.base.appframe.showCase.zijinCountyOfGuangdongProvinceThePeopleCourt,
              "execute_status": langData.base.appframe.showCase.caseHasBeen,
              "fraud_type": "courtClose",
              "fraud_type_display_name": langData.base.appframe.showCase.courtCase,
              "value": "330100190001019996"
            }],
            "type": "black_list"
          }]
        }, {
          "rule_id": 714750,
          "score": 40,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idCard,
          "risk_detail": [{
            "fuzzy_list_details": [{
              "fuzzy_id_number": "33010019000101****",
              "fraud_type": "creditCrack",
              "fraud_type_display_name": langData.base.appframe.showCase.creditOverdueList,
              "fuzzy_name": langData.base.appframe.showCase.test
            }],
            "fraud_type_display_name": langData.base.appframe.showCase.creditOverdueList,
            "description": langData.base.appframe.showCase.idCard,
            "type": "fuzzy_black_list"
          }]
        }, {
          "rule_id": 714784,
          "score": 27,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.monthsIdAssociatedMultipleApplicationInformation,
          "risk_detail": [{
            "frequency_detail_list": [{
              "data": ["123qq.com", "[fuzaa@qq.com,123qq.com]", "fuzaa@qq.com"],
              "detail": langData.base.appframe.showCase.idAssociatedMailboxForAMonth
            }, {
              "data": ["13971111315", "13093754143", "13913524424", "2167", "13847890321", "13122446688", "13628110000", "1357273", "2178"],
              "detail": langData.base.appframe.showCase.monthsIdAssociatedMobilePhoneNumber
            }], "type": "frequency_detail"
          }]
        }, {
          "rule_id": 714786,
          "score": 12,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.monthsApplicationInformationAssociatedWithMultipleId,
          "risk_detail": [{
            "frequency_detail_list": [{
              "data": ["330100190001019996", "6222081610000500000", "510723199605120000", "330111190001010055"],
              "detail": langData.base.appframe.showCase.monthsOfMobilePhoneNumberAssociatedIdNumber
            }], "type": "frequency_detail"
          }]
        }, {
          "rule_id": 714792,
          "score": 10,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.monthsContactPhoneNumberAsANumberGreaterThanOrEqualToNumberOfHands,
          "risk_detail": [{
            "cross_frequency_detail_list": [{"detail": langData.base.appframe.showCase.applicantContactPhoneNumberAsTheFirstHandNumber}],
            "type": "cross_frequency_detail"
          }]
        }, {
          "rule_id": 714804,
          "score": 5,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.daysEquipmentOrIdCardOrMobilePhoneNumberToApplyForTooManyTimes,
          "risk_detail": [{
            "frequency_detail_list": [{"detail": "7langData.base.appframe.showCase.daysIdCardApplicationNumber：41"}],
            "type": "frequency_detail"
          }]
        }, {
          "rule_id": 1118030,
          "score": 40,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.monthsAfterTheApplicantAppliesForLoanOnMultiplePlatforms,
          "risk_detail": [{
            "platform_detail_dimension": [{
              "count": 1,
              "detail": [{"count": 1, "industry_display_name": langData.base.appframe.showCase.creditCardCenter}],
              "dimension": langData.base.appframe.showCase.mobilePhone
            }, {
              "count": 7,
              "detail": [{"count": 5, "industry_display_name": langData.base.appframe.showCase.noIndustry}, {
                "count": 1,
                "industry_display_name": langData.base.appframe.showCase.creditCardCenter
              }, {"count": 1, "industry_display_name": langData.base.appframe.showCase.property}],
              "dimension": langData.base.appframe.showCase.idCardNumber
            }],
            "platform_detail": [{"count": 5, "industry_display_name": langData.base.appframe.showCase.noIndustry}, {
              "count": 1,
              "industry_display_name": langData.base.appframe.showCase.creditCardCenter
            }, {"count": 1, "industry_display_name": langData.base.appframe.showCase.property}],
            "description": langData.base.appframe.showCase.withinASpecifiedTime,
            "type": "platform_detail",
            "platform_count": 7
          }]
        }, {
          "rule_id": 1118486,
          "score": 1,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.acrossTheEventFields,
          "risk_detail": [{
            "cross_event_detail_list": [{"detail": langData.base.appframe.showCase.mainAttributeOfTheSame}],
            "type": "cross_event_detail"
          }]
        }, {
          "rule_id": 1118032,
          "score": 10,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idRiskGroupRules,
          "risk_detail": [{
            "suspect_team_detail_list": [{
              "group_id": "92079941",
              "dim_type": "idNumber",
              "dim_value": "6222081610000500000",
              "node_dist": langData.base.appframe.showCase.equipment,
              "fraud_dist": langData.base.appframe.showCase.courtCase,
              "black_rat": "3.57%",
              "grey_rat": "50%",
              "degree": 5,
              "total_cnt": 28,
              "black_cnt": 1,
              "grey_cnt": 14,
              "core_dst": 1,
              "black_dst": 1,
              "total_cnt_two": 7,
              "black_cnt_one": 6,
              "black_cnt_two": 7,
              "fraud_dist_one": langData.base.appframe.showCase.creditOverdueListOne,
              "fraud_dist_two": langData.base.appframe.showCase.creditOverdueListTwo,
            }], "type": "suspected_team"
          }]
        }, {
          "rule_id": 1122546,
          "score": 50,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.allKindsOfRulesSet,
          "risk_detail": [{
            "description": langData.base.appframe.showCase.idCardACreditOverdueList,
            "discredit_times": 6,
            "overdue_details": [{
              "overdue_time": "2016-07",
              "overdue_amount_range": "(10000, 50000]",
              "overdue_day_range": "(60, 90]",
              "overdue_count": 3
            }, {
              "overdue_time": "2016-07",
              "overdue_amount_range": "(10000, 50000]",
              "overdue_day_range": "(60, 90]",
              "overdue_count": 7
            }, {
              "overdue_time": "2016-07",
              "overdue_amount_range": "(1000, 5000]",
              "overdue_day_range": "360+",
              "overdue_count": 2
            }, {
              "overdue_time": "2016-07",
              "overdue_amount_range": "(100000, 500000]",
              "overdue_day_range": "(270, 360]",
              "overdue_count": 1
            }, {
              "overdue_time": "2016-07",
              "overdue_amount_range": "(10000, 50000]",
              "overdue_day_range": "(180, 270]",
              "overdue_count": 5
            }, {"overdue_time": "2016-07", "overdue_day_range": "(60, 90]", "overdue_count": 4}],
            "type": "discredit_count"
          }, {
            "hit_type_display_name": langData.base.appframe.showCase.idCardNumber,
            "fraud_type_display_name": langData.base.appframe.showCase.courtFaithless + langData.base.appframe.showCase.courtFaithless + langData.base.appframe.showCase.courtFaithless,
            "description": langData.base.appframe.showCase.idCourtFaithlessList,
            "court_details": [{
              "value": "330100190001019996",
              "fraud_type": "court",
              "fraud_type_display_name": langData.base.appframe.showCase.courtFaithless,
              "executed_name": langData.base.appframe.showCase.leeTest,
              "age": "41",
              "gender": langData.base.appframe.showCase.male,
              "province": langData.base.appframe.showCase.huNan,
              "case_date": langData.base.appframe.showCase.year,
              "execute_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "term_duty": langData.base.appframe.showCase.theDefendantToRepayLoan,
              "execute_subject": "25215",
              "execute_status": langData.base.appframe.showCase.caseHasBeen,
              "evidence_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "carry_out": langData.base.appframe.showCase.allDidNotFulfil,
              "specific_circumstances": langData.base.appframe.showCase.otherPerformanceAbilityAndRefuseFulfillItsObligationsDetermineBindLegalDocuments,
              "execute_code": langData.base.appframe.showCase.firstFourZaiZhongZiEquilibriumMethodInPeople,
              "case_code": langData.base.appframe.showCase.xiang,
              "evidence_time": 1159174064000
            }, {
              "value": "330100190001019996",
              "fraud_type": "court",
              "fraud_type_display_name": langData.base.appframe.showCase.courtFaithless,
              "executed_name": langData.base.appframe.showCase.leeTest,
              "age": "41",
              "gender": langData.base.appframe.showCase.male,
              "province": langData.base.appframe.showCase.huNan,
              "case_date": langData.base.appframe.showCase.year,
              "execute_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "term_duty": langData.base.appframe.showCase.theDefendantToRepayLoan,
              "execute_subject": "25215",
              "execute_status": langData.base.appframe.showCase.caseHasBeen,
              "evidence_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "carry_out": langData.base.appframe.showCase.allDidNotFulfil,
              "specific_circumstances": langData.base.appframe.showCase.otherPerformanceAbilityAndRefuseFulfillItsObligationsDetermineBindLegalDocuments,
              "execute_code": langData.base.appframe.showCase.firstFourZaiZhongZiEquilibriumMethodInPeople,
              "case_code": langData.base.appframe.showCase.xiang,
              "evidence_time": 1159174064000
            }, {
              "value": "330100190001019996",
              "fraud_type": "court",
              "fraud_type_display_name": langData.base.appframe.showCase.courtFaithless,
              "executed_name": langData.base.appframe.showCase.leeTest,
              "age": "41",
              "gender": langData.base.appframe.showCase.male,
              "province": langData.base.appframe.showCase.huNan,
              "case_date": langData.base.appframe.showCase,
              "execute_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "term_duty": langData.base.appframe.showCase.theDefendantToRepayLoan,
              "execute_subject": "25215",
              "execute_status": langData.base.appframe.showCase.caseHasBeen,
              "evidence_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "carry_out": langData.base.appframe.showCase.allDidNotFulfil,
              "specific_circumstances": langData.base.appframe.showCase.otherPerformanceAbilityAndRefuseFulfillItsObligationsDetermineBindLegalDocuments,
              "execute_code": langData.base.appframe.showCase.firstFourZaiZhongZiEquilibriumMethodInPeople,
              "case_code": langData.base.appframe.showCase.xiang,
              "evidence_time": 1159174064000
            }],
            "type": "black_list"
          }, {
            "fuzzy_list_details": [{
              "fuzzy_id_number": "33010019000101****",
              "fraud_type": "creditCrack",
              "fraud_type_display_name": langData.base.appframe.showCase.creditOverdueList,
              "fuzzy_name": langData.base.appframe.showCase.test
            }],
            "fraud_type_display_name": langData.base.appframe.showCase.creditOverdueList,
            "description": langData.base.appframe.showCase.idCard,
            "type": "fuzzy_black_list"
          }, {
            "description": langData.base.appframe.showCase.whetherACustomList,
            "type": "custom_list",
            "high_risk_areas": ["12345", "67890"]
          }, {
            "platform_detail_dimension": [{
              "count": 1,
              "detail": [{"count": 1, "industry_display_name": langData.base.appframe.showCase.creditCardCenter}],
              "dimension": langData.base.appframe.showCase.mobilePhone
            }, {
              "count": 7,
              "detail": [{"count": 5, "industry_display_name": langData.base.appframe.showCase.noIndustry}, {
                "count": 1,
                "industry_display_name": langData.base.appframe.showCase.creditCardCenter
              }, {"count": 1, "industry_display_name": langData.base.appframe.showCase.property}],
              "dimension": langData.base.appframe.showCase.idCardNumber
            }],
            "platform_detail": [{"count": 5, "industry_display_name": langData.base.appframe.showCase.noIndustry}, {
              "count": 1,
              "industry_display_name": langData.base.appframe.showCase.creditCardCenter
            }, {"count": 1, "industry_display_name": langData.base.appframe.showCase.property}],
            "description": langData.base.appframe.showCase.withinASpecifiedTime,
            "type": "platform_detail",
            "platform_count": 7
          }, {
            "hit_type_display_name": langData.base.appframe.showCase.idCardNumber,
            "fraud_type_display_name": langData.base.appframe.showCase.creditOverdueList,
            "grey_list_details": [{
              "evidence_time": 1159174064000,
              "risk_level": langData.base.appframe.showCase.high,
              "fraud_type": "creditCrack",
              "fraud_type_display_name": langData.base.appframe.showCase.creditOverdueListOne,
              "value": "330100190001019996"
            }],
            "description": langData.base.appframe.showCase.idIsHighiskWatchList,
            "type": "grey_list"
          }, {
            "hit_type_display_name": langData.base.appframe.showCase.idCardNumber,
            "fraud_type_display_name": langData.base.appframe.showCase.carRentalDefault,
            "description": langData.base.appframe.showCase.idAVehicleLeasingDefaultList,
            "type": "black_list"
          }, {
            "frequency_detail_list": [{
              "data": ["123qq.com", "[fuzaa@qq.com,123qq.com]", "fuzaa@qq.com"],
              "detail": langData.base.appframe.showCase.idAssociatedMailboxForAMonth
            }], "type": "frequency_detail"
          }, {
            "cross_frequency_detail_list": [{"detail": langData.base.appframe.showCase.applicantContactPhoneNumberAsTheFirstHandNumber}, {
              "data": ["13971111315", "13093754143", "13913524424", "2167", "1357273", "2178", "18868875449"],
              "detail": langData.base.appframe.showCase.borrowerIdLoanAssociatedNumberOfMobilePhoneNumber
            }], "type": "cross_frequency_detail"
          }, {
            "cross_event_detail_list": [{"detail": langData.base.appframe.showCase.mainAttributeOfTheSame}],
            "type": "cross_event_detail"
          }]
        }],
        "final_decision": "REJECT"
      },
      "AUTHENTICATION": {
        "output_fields": {"antifraud_decision": "Reject", "antifraud_model_score": 80},
        "final_score": 611,
        "risk_items": [{
          "rule_id": 714622,
          "score": 10,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idCardOwnershipStatusInHighRiskIsConcentrated,
          "risk_detail": [{
            "description": langData.base.appframe.showCase.whetherACustomList,
            "type": "custom_list",
            "high_risk_areas": [langData.base.appframe.showCase.hangzhouCityZhejiangProvince]
          }]
        }, {
          "rule_id": 714650,
          "score": 80,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idCourtFaithlessList,
          "risk_detail": [{
            "hit_type_display_name": langData.base.appframe.showCase.idCardNumber,
            "fraud_type_display_name": langData.base.appframe.showCase.courtFaithless + langData.base.appframe.showCase.courtFaithless + langData.base.appframe.showCase.courtFaithless,
            "description": langData.base.appframe.showCase.idCourtFaithlessList,
            "court_details": [{
              "value": "330100190001019996",
              "fraud_type": "court",
              "fraud_type_display_name": langData.base.appframe.showCase.courtFaithless,
              "executed_name": langData.base.appframe.showCase.leeTest,
              "age": "41",
              "gender": langData.base.appframe.showCase.male,
              "province": langData.base.appframe.showCase.huNan,
              "case_date": langData.base.appframe.showCase.year,
              "execute_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "term_duty": langData.base.appframe.showCase.theDefendantToRepayLoan,
              "execute_subject": "25215",
              "execute_status": langData.base.appframe.showCase.caseHasBeen,
              "evidence_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "carry_out": langData.base.appframe.showCase.allDidNotFulfil,
              "specific_circumstances": langData.base.appframe.showCase.otherPerformanceAbilityAndRefuseFulfillItsObligationsDetermineBindLegalDocuments,
              "execute_code": langData.base.appframe.showCase.firstFourZaiZhongZiEquilibriumMethodInPeople,
              "case_code": langData.base.appframe.showCase.xiang,
              "evidence_time": 1159174064000
            }, {
              "value": "330100190001019996",
              "fraud_type": "court",
              "fraud_type_display_name": langData.base.appframe.showCase.courtFaithless,
              "executed_name": langData.base.appframe.showCase.leeTest,
              "age": "41",
              "gender": langData.base.appframe.showCase.male,
              "province": langData.base.appframe.showCase.huNan,
              "case_date": langData.base.appframe.showCase.year,
              "execute_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "term_duty": langData.base.appframe.showCase.theDefendantToRepayLoan,
              "execute_subject": "25215",
              "execute_status": langData.base.appframe.showCase.caseHasBeen,
              "evidence_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "carry_out": langData.base.appframe.showCase.allDidNotFulfil,
              "specific_circumstances": langData.base.appframe.showCase.otherPerformanceAbilityAndRefuseFulfillItsObligationsDetermineBindLegalDocuments,
              "execute_code": langData.base.appframe.showCase.firstFourZaiZhongZiEquilibriumMethodInPeople,
              "case_code": langData.base.appframe.showCase.xiang,
              "evidence_time": 1159174064000
            }, {
              "value": "330100190001019996",
              "fraud_type": "court",
              "fraud_type_display_name": langData.base.appframe.showCase.courtFaithless,
              "executed_name": langData.base.appframe.showCase.leeTest,
              "age": "41",
              "gender": langData.base.appframe.showCase.male,
              "province": langData.base.appframe.showCase.huNan,
              "case_date": langData.base.appframe.showCase.year,
              "execute_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "term_duty": langData.base.appframe.showCase.theDefendantToRepayLoan,
              "execute_subject": "25215",
              "execute_status": langData.base.appframe.showCase.caseHasBeen,
              "evidence_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "carry_out": langData.base.appframe.showCase.allDidNotFulfil,
              "specific_circumstances": langData.base.appframe.showCase.otherPerformanceAbilityAndRefuseFulfillItsObligationsDetermineBindLegalDocuments,
              "execute_code": langData.base.appframe.showCase.firstFourZaiZhongZiEquilibriumMethodInPeople,
              "case_code": langData.base.appframe.showCase.xiang,
              "evidence_time": 1159174064000
            }],
            "type": "black_list"
          }]
        }, {
          "rule_id": 714686,
          "score": 80,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idCourtExecutionList,
          "risk_detail": [{
            "hit_type_display_name": langData.base.appframe.showCase.idCardNumber,
            "fraud_type_display_name": langData.base.appframe.showCase.theCourtExecution + langData.base.appframe.showCase.theCourtExecution + langData.base.appframe.showCase.theCourtExecution,
            "description": langData.base.appframe.showCase.idCourtExecutionList,
            "court_details": [{
              "execute_subject": "82770",
              "execute_court": langData.base.appframe.showCase.nananThePeoplesCourt,
              "executed_name": langData.base.appframe.showCase.WJH,
              "case_date": langData.base.appframe.showCase.year,
              "evidence_court": langData.base.appframe.showCase.nananThePeoplesCourt,
              "execute_status": langData.base.appframe.showCase.executing,
              "fraud_type": "courtZhixing",
              "fraud_type_display_name": langData.base.appframe.showCase.theCourtExecution,
              "value": "330100190001019996"
            }, {
              "execute_subject": "82770",
              "execute_court": langData.base.appframe.showCase.nananThePeoplesCourt,
              "executed_name": langData.base.appframe.showCase.WJH,
              "case_date": langData.base.appframe.showCase.year,
              "evidence_court": langData.base.appframe.showCase.nananThePeoplesCourt,
              "execute_status": langData.base.appframe.showCase.executing,
              "fraud_type": "courtZhixing",
              "fraud_type_display_name": langData.base.appframe.showCase.theCourtExecution,
              "value": "330100190001019996"
            }, {
              "execute_subject": "82770",
              "execute_court": langData.base.appframe.showCase.nananThePeoplesCourt,
              "case_date": langData.base.appframe.showCase.year,
              "evidence_court": langData.base.appframe.showCase.nananThePeoplesCourt,
              "execute_status": langData.base.appframe.showCase.executing,
              "fraud_type": "courtZhixing",
              "fraud_type_display_name": langData.base.appframe.showCase.theCourtExecution,
              "value": "330100190001019996"
            }],
            "type": "black_list"
          }]
        }, {
          "rule_id": 714696,
          "score": 105,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idCardACreditOverdueList,
          "risk_detail": [{
            "description": langData.base.appframe.showCase.idCardACreditOverdueList,
            "discredit_times": 6,
            "overdue_details": [{
              "overdue_time": "2016-07",
              "overdue_amount_range": "(10000, 50000]",
              "overdue_day_range": "(60, 90]",
              "overdue_count": 3
            }, {
              "overdue_time": "2016-07",
              "overdue_amount_range": "(10000, 50000]",
              "overdue_day_range": "(60, 90]",
              "overdue_count": 7
            }, {
              "overdue_time": "2016-07",
              "overdue_amount_range": "(1000, 5000]",
              "overdue_day_range": "360+",
              "overdue_count": 2
            }, {
              "overdue_time": "2016-07",
              "overdue_amount_range": "(100000, 500000]",
              "overdue_day_range": "(270, 360]",
              "overdue_count": 1
            }, {
              "overdue_time": "2016-07",
              "overdue_amount_range": "(10000, 50000]",
              "overdue_day_range": "(180, 270]",
              "overdue_count": 5
            }, {"overdue_time": "2016-07", "overdue_day_range": "(60, 90]", "overdue_count": 4}],
            "type": "discredit_count"
          }]
        }, {
          "rule_id": 714702,
          "score": 40,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idIsHighiskWatchList,
          "risk_detail": [{
            "hit_type_display_name": langData.base.appframe.showCase.idCardNumber,
            "fraud_type_display_name": langData.base.appframe.showCase.creditOverdueListOne,
            "grey_list_details": [{
              "evidence_time": 1159174064000,
              "risk_level": langData.base.appframe.showCase.high,
              "fraud_type": "creditCrack",
              "fraud_type_display_name": langData.base.appframe.showCase.creditOverdueListOne,
              "value": "330100190001019996"
            }],
            "description": langData.base.appframe.showCase.idIsHighiskWatchList,
            "type": "grey_list"
          }]
        }, {
          "rule_id": 714730,
          "score": 70,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idAVehicleLeasingDefaultList,
          "risk_detail": [{
            "hit_type_display_name": langData.base.appframe.showCase.idCardNumber,
            "fraud_type_display_name": langData.base.appframe.showCase.carRentalDefault,
            "description": langData.base.appframe.showCase.idAVehicleLeasingDefaultList,
            "type": "black_list"
          }]
        }, {
          "rule_id": 714736,
          "score": 40,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idACourtCaseList,
          "risk_detail": [{
            "hit_type_display_name": langData.base.appframe.showCase.idCardNumber,
            "fraud_type_display_name": langData.base.appframe.showCase.courtCase + langData.base.appframe.showCase.courtCase,
            "description": langData.base.appframe.showCase.idACourtCaseList,
            "court_details": [{
              "execute_court": langData.base.appframe.showCase.zijinCountyOfGuangdongProvinceThePeopleCourt,
              "case_code": langData.base.appframe.showCase.firstRiverPurpleMethodOfWord,
              "executed_name": langData.base.appframe.showCase.zhangTest,
              "case_date": langData.base.appframe.showCase.year,
              "evidence_court": langData.base.appframe.showCase.zijinCountyOfGuangdongProvinceThePeopleCourt,
              "fraud_type": "courtClose",
              "fraud_type_display_name": langData.base.appframe.showCase.courtCase,
              "value": "330100190001019996"
            }, {
              "execute_subject": "30550",
              "execute_court": langData.base.appframe.showCase.zijinCountyOfGuangdongProvinceThePeopleCourt,
              "case_code": langData.base.appframe.showCase.firstRiverPurpleMethodOfWord,
              "executed_name": langData.base.appframe.showCase.zhangTest,
              "case_date": langData.base.appframe.showCase.year,
              "evidence_court": langData.base.appframe.showCase.zijinCountyOfGuangdongProvinceThePeopleCourt,
              "execute_status": langData.base.appframe.showCase.caseHasBeen,
              "fraud_type": "courtClose",
              "fraud_type_display_name": langData.base.appframe.showCase.courtCase,
              "value": "330100190001019996"
            }],
            "type": "black_list"
          }]
        }, {
          "rule_id": 714750,
          "score": 40,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idCard,
          "risk_detail": [{
            "fuzzy_list_details": [{
              "fuzzy_id_number": "33010019000101****",
              "fraud_type": "creditCrack",
              "fraud_type_display_name": langData.base.appframe.showCase.creditOverdueList,
              "fuzzy_name": langData.base.appframe.showCase.test
            }],
            "fraud_type_display_name": langData.base.appframe.showCase.creditOverdueList,
            "description": langData.base.appframe.showCase.idCard,
            "type": "fuzzy_black_list"
          }]
        }, {
          "rule_id": 714784,
          "score": 27,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.monthsIdAssociatedMultipleApplicationInformation,
          "risk_detail": [{
            "frequency_detail_list": [{
              "data": ["123qq.com", "[fuzaa@qq.com,123qq.com]", "fuzaa@qq.com"],
              "detail": langData.base.appframe.showCase.idAssociatedMailboxForAMonth
            }, {
              "data": ["13971111315", "13093754143", "13913524424", "2167", "13847890321", "13122446688", "13628110000", "1357273", "2178"],
              "detail": langData.base.appframe.showCase.monthsIdAssociatedMobilePhoneNumber
            }], "type": "frequency_detail"
          }]
        }, {
          "rule_id": 714786,
          "score": 12,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.monthsApplicationInformationAssociatedWithMultipleId,
          "risk_detail": [{
            "frequency_detail_list": [{
              "data": ["330100190001019996", "6222081610000500000", "510723199605120000", "330111190001010055"],
              "detail": langData.base.appframe.showCase.monthsOfMobilePhoneNumberAssociatedIdNumber
            }], "type": "frequency_detail"
          }]
        }, {
          "rule_id": 714792,
          "score": 10,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.monthsContactPhoneNumberAsANumberGreaterThanOrEqualToNumberOfHands,
          "risk_detail": [{
            "cross_frequency_detail_list": [{"detail": langData.base.appframe.showCase.applicantContactPhoneNumberAsTheFirstHandNumber}],
            "type": "cross_frequency_detail"
          }]
        }, {
          "rule_id": 714804,
          "score": 5,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.daysEquipmentOrIdCardOrMobilePhoneNumberToApplyForTooManyTimes,
          "risk_detail": [{
            "frequency_detail_list": [{"detail": langData.base.appframe.showCase.daysIdCardApplicationNumber}],
            "type": "frequency_detail"
          }]
        }, {
          "rule_id": 1118030,
          "score": 40,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.monthsAfterTheApplicantAppliesForLoanOnMultiplePlatforms,
          "risk_detail": [{
            "platform_detail_dimension": [{
              "count": 1,
              "detail": [{"count": 1, "industry_display_name": langData.base.appframe.showCase.creditCardCenter}],
              "dimension": langData.base.appframe.showCase.mobilePhone
            }, {
              "count": 7,
              "detail": [{"count": 5, "industry_display_name": langData.base.appframe.showCase.noIndustry}, {
                "count": 1,
                "industry_display_name": langData.base.appframe.showCase.creditCardCenter
              }, {"count": 1, "industry_display_name": langData.base.appframe.showCase.property}],
              "dimension": langData.base.appframe.showCase.idCardNumber
            }],
            "platform_detail": [{"count": 5, "industry_display_name": langData.base.appframe.showCase.noIndustry}, {
              "count": 1,
              "industry_display_name": langData.base.appframe.showCase.creditCardCenter
            }, {"count": 1, "industry_display_name": langData.base.appframe.showCase.property}],
            "description": langData.base.appframe.showCase.withinASpecifiedTime,
            "type": "platform_detail",
            "platform_count": 7
          }]
        }, {
          "rule_id": 1118486,
          "score": 1,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.acrossTheEventFields,
          "risk_detail": [{
            "cross_event_detail_list": [{"detail": langData.base.appframe.showCase.mainAttributeOfTheSame}],
            "type": "cross_event_detail"
          }]
        }, {
          "rule_id": 1118032,
          "score": 10,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.idRiskGroupRules,
          "risk_detail": [{
            "suspect_team_detail_list": [{
              "group_id": "92079941",
              "dim_type": "idNumber",
              "dim_value": "6222081610000500000",
              "node_dist": langData.base.appframe.showCase.equipment,
              "fraud_dist": langData.base.appframe.showCase.courtCase,
              "black_rat": "3.57%",
              "grey_rat": "50%",
              "degree": 5,
              "total_cnt": 28,
              "black_cnt": 1,
              "grey_cnt": 14,
              "core_dst": 1,
              "black_dst": 1,
              "total_cnt_two": 7,
              "black_cnt_one": 6,
              "black_cnt_two": 7,
              "fraud_dist_one": langData.base.appframe.showCase.creditOverdueListOne,
              "fraud_dist_two": langData.base.appframe.showCase.creditOverdueListTwo,
            }], "type": "suspected_team"
          }]
        }, {
          "rule_id": 1122546,
          "score": 50,
          "decision": "Accept",
          "risk_name": langData.base.appframe.showCase.allKindsOfRulesSet,
          "risk_detail": [{
            "description": langData.base.appframe.showCase.idCardACreditOverdueList,
            "discredit_times": 6,
            "overdue_details": [{
              "overdue_time": "2016-07",
              "overdue_amount_range": "(10000, 50000]",
              "overdue_day_range": "(60, 90]",
              "overdue_count": 3
            }, {
              "overdue_time": "2016-07",
              "overdue_amount_range": "(10000, 50000]",
              "overdue_day_range": "(60, 90]",
              "overdue_count": 7
            }, {
              "overdue_time": "2016-07",
              "overdue_amount_range": "(1000, 5000]",
              "overdue_day_range": "360+",
              "overdue_count": 2
            }, {
              "overdue_time": "2016-07",
              "overdue_amount_range": "(100000, 500000]",
              "overdue_day_range": "(270, 360]",
              "overdue_count": 1
            }, {
              "overdue_time": "2016-07",
              "overdue_amount_range": "(10000, 50000]",
              "overdue_day_range": "(180, 270]",
              "overdue_count": 5
            }, {"overdue_time": "2016-07", "overdue_day_range": "(60, 90]", "overdue_count": 4}],
            "type": "discredit_count"
          }, {
            "hit_type_display_name": langData.base.appframe.showCase.idCardNumber,
            "fraud_type_display_name": langData.base.appframe.showCase.courtFaithless + langData.base.appframe.showCase.courtFaithless + langData.base.appframe.showCase.courtFaithless,
            "description": langData.base.appframe.showCase.idCourtFaithlessList,
            "court_details": [{
              "value": "330100190001019996",
              "fraud_type": "court",
              "fraud_type_display_name": langData.base.appframe.showCase.courtFaithless,
              "executed_name": langData.base.appframe.showCase.leeTest,
              "age": "41",
              "gender": langData.base.appframe.showCase.male,
              "province": langData.base.appframe.showCase.huNan,
              "case_date": langData.base.appframe.showCase.year,
              "execute_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "term_duty": langData.base.appframe.showCase.theDefendantToRepayLoan,
              "execute_subject": "25215",
              "execute_status": langData.base.appframe.showCase.caseHasBeen,
              "evidence_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "carry_out": langData.base.appframe.showCase.allDidNotFulfil,
              "specific_circumstances": langData.base.appframe.showCase.otherPerformanceAbilityAndRefuseFulfillItsObligationsDetermineBindLegalDocuments,
              "execute_code": langData.base.appframe.showCase.firstFourZaiZhongZiEquilibriumMethodInPeople,
              "case_code": langData.base.appframe.showCase.xiang,
              "evidence_time": 1159174064000
            }, {
              "value": "330100190001019996",
              "fraud_type": "court",
              "fraud_type_display_name": langData.base.appframe.showCase.courtFaithless,
              "executed_name": langData.base.appframe.showCase.leeTest,
              "age": "41",
              "gender": langData.base.appframe.showCase.male,
              "province": langData.base.appframe.showCase.huNan,
              "case_date": langData.base.appframe.showCase.year,
              "execute_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "term_duty": langData.base.appframe.showCase.theDefendantToRepayLoan,
              "execute_subject": "25215",
              "execute_status": langData.base.appframe.showCase.caseHasBeen,
              "evidence_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "carry_out": langData.base.appframe.showCase.allDidNotFulfil,
              "specific_circumstances": langData.base.appframe.showCase.otherPerformanceAbilityAndRefuseFulfillItsObligationsDetermineBindLegalDocuments,
              "execute_code": langData.base.appframe.showCase.firstFourZaiZhongZiEquilibriumMethodInPeople,
              "case_code": langData.base.appframe.showCase.xiang,
              "evidence_time": 1159174064000
            }, {
              "value": "330100190001019996",
              "fraud_type": "court",
              "fraud_type_display_name": langData.base.appframe.showCase.courtFaithless,
              "executed_name": langData.base.appframe.showCase.leeTest,
              "age": "41",
              "gender": langData.base.appframe.showCase.male,
              "province": langData.base.appframe.showCase.huNan,
              "case_date": langData.base.appframe.showCase.year,
              "execute_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "term_duty": langData.base.appframe.showCase.theDefendantToRepayLoan,
              "execute_subject": "25215",
              "execute_status": langData.base.appframe.showCase.caseHasBeen,
              "evidence_court": langData.base.appframe.showCase.hengnanCountyPeopleCourt,
              "carry_out": langData.base.appframe.showCase.allDidNotFulfil,
              "specific_circumstances": langData.base.appframe.showCase.otherPerformanceAbilityAndRefuseFulfillItsObligationsDetermineBindLegalDocuments,
              "execute_code": langData.base.appframe.showCase.firstFourZaiZhongZiEquilibriumMethodInPeople,
              "case_code": langData.base.appframe.showCase.xiang,
              "evidence_time": 1159174064000
            }],
            "type": "black_list"
          }, {
            "fuzzy_list_details": [{
              "fuzzy_id_number": "33010019000101****",
              "fraud_type": "creditCrack",
              "fraud_type_display_name": langData.base.appframe.showCase.creditOverdueListOne,
              "fuzzy_name": langData.base.appframe.showCase.test
            }],
            "fraud_type_display_name": langData.base.appframe.showCase.creditOverdueListOne,
            "description": langData.base.appframe.showCase.idCard,
            "type": "fuzzy_black_list"
          }, {
            "description": langData.base.appframe.showCase.whetherACustomList,
            "type": "custom_list",
            "high_risk_areas": ["12345", "67890"]
          }, {
            "platform_detail_dimension": [{
              "count": 1,
              "detail": [{"count": 1, "industry_display_name": langData.base.appframe.showCase.creditCardCenter}],
              "dimension": langData.base.appframe.showCase.mobilePhone
            }, {
              "count": 7,
              "detail": [{"count": 5, "industry_display_name": langData.base.appframe.showCase.noIndustry}, {
                "count": 1,
                "industry_display_name": langData.base.appframe.showCase.creditCardCenter
              }, {"count": 1, "industry_display_name": langData.base.appframe.showCase.property}],
              "dimension": langData.base.appframe.showCase.idCardNumber
            }],
            "platform_detail": [{"count": 5, "industry_display_name": langData.base.appframe.showCase.noIndustry}, {
              "count": 1,
              "industry_display_name": langData.base.appframe.showCase.creditCardCenter
            }, {"count": 1, "industry_display_name": langData.base.appframe.showCase.property}],
            "description": langData.base.appframe.showCase.withinASpecifiedTime,
            "type": "platform_detail",
            "platform_count": 7
          }, {
            "hit_type_display_name": langData.base.appframe.showCase.idCardNumber,
            "fraud_type_display_name": langData.base.appframe.showCase.creditOverdueListOne,
            "grey_list_details": [{
              "evidence_time": 1159174064000,
              "risk_level": langData.base.appframe.showCase.high,
              "fraud_type": "creditCrack",
              "fraud_type_display_name": langData.base.appframe.showCase.creditOverdueListOne,
              "value": "330100190001019996"
            }],
            "description": langData.base.appframe.showCase.idIsHighiskWatchList,
            "type": "grey_list"
          }, {
            "hit_type_display_name": langData.base.appframe.showCase.idCardNumber,
            "fraud_type_display_name": langData.base.appframe.showCase.carRentalDefault,
            "description": langData.base.appframe.showCase.idAVehicleLeasingDefaultList,
            "type": "black_list"
          }, {
            "frequency_detail_list": [{
              "data": ["123qq.com", "[fuzaa@qq.com,123qq.com]", "fuzaa@qq.com"],
              "detail": langData.base.appframe.showCase.idAssociatedMailboxForAMonth
            }], "type": "frequency_detail"
          }, {
            "cross_frequency_detail_list": [{"detail": langData.base.appframe.showCase.applicantContactPhoneNumberAsTheFirstHandNumber}, {
              "data": ["13971111315", "13093754143", "13913524424", "2167", "1357273", "2178", "18868875449"],
              "detail": langData.base.appframe.showCase.borrowerIdLoanAssociatedNumberOfMobilePhoneNumber
            }], "type": "cross_frequency_detail"
          }, {
            "cross_event_detail_list": [{"detail": langData.base.appframe.showCase.mainAttributeOfTheSame}],
            "type": "cross_event_detail"
          }]
        }],
        "final_decision": "REJECT"
      },
      "POSTLOAN": {"final_decision": "PASS"}
    }
  }];
  // 执行显示征信报告的方法
  fuc && fuc(_this.data);
  console.log(2222334);
};
const renderTdReport = () => {
  return (
      <div>
        <Fieldset headerType='gist' legend={langData.base.appframe.showCase.creditReport} >
          <Iframe url='/asset/tdreport/tdreport.html' onLoad={onLoad} local/>
        </Fieldset>
      </div>
  );
}
</script>
