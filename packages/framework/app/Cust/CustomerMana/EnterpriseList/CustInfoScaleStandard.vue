<template>
<div style="width: 100%;height: 100%;overflow: auto;color: rgba(0, 0, 0, 0.9);">
	<div id="form1" style="padding: 5px;">
		<table id="id_table_cust_scale" cellpadding="0" cellspacing="0" align="center" border="1">
		    <tr align="center">
		        <td><h4>行业名称</h4></td>
		        <td><h4>指标名称</h4></td>
		        <td><h4>计量单位</h4></td>
		        <td><h4>大型</h4></td>
		        <td><h4>中型</h4></td>
		        <td><h4>小型</h4></td>
		        <td><h4>微型</h4></td>
		    </tr>
		    <tr align="center">
		    	<td>农、林、牧、渔业</td>
		    	<td>营业收入(Y)</td>
		    	<td>万元</td>
		    	<td>Y≥20000</td>
		    	<td>500≤Y＜20000</td>
		    	<td>50≤Y＜500</td>
		    	<td>Y＜50</td>
		    </tr>
		    <tr align="center">
		    	<td>工业 *</td>
		    	<td>从业人员(X)</td>
		    	<td>人</td>
		    	<td>X≥1000</td>
		    	<td>300≤X＜1000</td>
		    	<td>20≤X＜300</td>
		    	<td>X＜20</td>
		    </tr>
		    <tr align="center">
		    	<td>工业 *</td>
		    	<td>营业收入(Y)</td>
		    	<td>万元</td>
		    	<td>Y≥40000</td>
		    	<td>2000≤Y＜40000</td>
		    	<td>300≤Y＜2000</td>
		    	<td>Y＜300</td>
		    </tr>
		    <tr align="center">
		    	<td>建筑业</td>
		    	<td>营业收入(Y)</td>
		    	<td>万元</td>
		    	<td>Y≥80000</td>
		    	<td>6000≤Y＜80000</td>
		    	<td>300≤Y＜6000</td>
		    	<td>Y＜300</td>

		    </tr>
		    <tr align="center">
		    	<td>建筑业</td>
		    	<td>资产总额(Z)</td>
		    	<td>万元</td>
		    	<td>Z≥80000</td>
		    	<td>5000≤Z＜80000</td>
		    	<td>300≤Z＜5000</td>
		    	<td>Z＜300</td>
		    </tr>
		    <tr align="center">
		    	<td>批发业</td>
		    	<td>从业人员(X)</td>
		    	<td>人</td>
		    	<td>X≥200</td>
		    	<td>20≤X＜200</td>
		    	<td>5≤X＜20</td>
		    	<td>X＜5</td>
		    </tr>
		    <tr align="center">
		    	<td>批发业</td>
		    	<td>营业收入(Y)</td>
		    	<td>万元</td>
		    	<td>Y≥40000</td>
		    	<td>5000≤Y＜40000</td>
		    	<td>1000≤Y＜5000</td>
		    	<td>Y＜1000</td>
		    </tr>
		    <tr align="center">
		    	<td>零售业</td>
		    	<td>从业人员(X)</td>
		    	<td>人</td>
		    	<td>X≥300</td>
		    	<td>50≤X＜300</td>
		    	<td>10≤X＜50</td>
		    	<td>X＜10</td>
		    </tr>
		    <tr align="center">
		    	<td>零售业</td>
		    	<td>营业收入(Y)</td>
		    	<td>万元</td>
		    	<td>Y≥20000</td>
		    	<td>500≤Y＜20000</td>
		    	<td>100≤Y＜500</td>
		    	<td>Y＜100</td>
		    </tr>
		   <tr align="center">
		    	<td>交通运输业</td>
		    	<td>从业人员(X)</td>
		    	<td>人</td>
		    	<td>X≥1000</td>
		    	<td>300≤X＜1000</td>
		    	<td>20≤X＜300</td>
		    	<td>X＜20</td>
		    </tr>
		    <tr align="center">
		    	<td>交通运输业</td>
		    	<td>营业收入(Y)</td>
		    	<td>万元</td>
		    	<td>Y≥30000</td>
		    	<td>3000≤Y＜30000</td>
		    	<td>200≤Y＜3000</td>
		    	<td>Y＜200</td>
		    </tr>
		    <tr align="center">
		    	<td>仓储业</td>
		    	<td>从业人员(X)</td>
		    	<td>人</td>
		    	<td>X≥200</td>
		    	<td>100≤X＜200</td>
		    	<td>20≤X＜100</td>
		    	<td>X＜20</td>
		    </tr>
		    <tr align="center">
		    	<td>仓储业</td>
		    	<td>营业收入(Y)</td>
		    	<td>万元</td>
		    	<td>Y≥30000</td>
		    	<td>1000≤Y＜30000</td>
		    	<td>100≤Y＜1000</td>
		    	<td>Y＜100</td>
		    </tr>
		    <tr align="center">
		    	<td>邮政业</td>
		    	<td>从业人员(X)</td>
		    	<td>人</td>
		    	<td>X≥1000</td>
		    	<td>300≤X＜1000</td>
		    	<td>20≤X＜300</td>
		    	<td>X＜20</td>
		    </tr>
		    <tr align="center">
		    	<td>邮政业</td>
		    	<td>营业收入(Y)</td>
		    	<td>万元</td>
		    	<td>Y≥30000</td>
		    	<td>2000≤Y＜30000</td>
		    	<td>100≤Y＜2000</td>
		    	<td>Y＜100</td>
		    </tr>
		    <tr align="center">
		    	<td>住宿业</td>
		    	<td>从业人员(X)</td>
		    	<td>人</td>
		    	<td>X≥300</td>
		    	<td>100≤X＜300</td>
		    	<td>10≤X＜100</td>
		    	<td>X＜10</td>
		    </tr>
		    <tr align="center">
		    	<td>住宿业</td>
		    	<td>营业收入(Y)</td>
		    	<td>万元</td>
		    	<td>Y≥10000</td>
		    	<td>2000≤Y＜10000</td>
		    	<td>100≤Y＜2000</td>
		    	<td>Y＜100</td>
		    </tr>
		    <tr align="center">
		    	<td>餐饮业</td>
		    	<td>从业人员(X)</td>
		    	<td>人</td>
		    	<td>X≥300</td>
		    	<td>100≤X＜300</td>
		    	<td>10≤X＜100</td>
		    	<td>X＜10</td>
		    </tr>
		   <tr align="center">
		    	<td>餐饮业</td>
		    	<td>营业收入(Y)</td>
		    	<td>万元</td>
		    	<td>Y≥10000</td>
		    	<td>2000≤Y＜10000</td>
		    	<td>100≤Y＜2000</td>
		    	<td>Y＜100</td>
		    </tr>
		    <tr align="center">
		    	<td>信息传输业*</td>
		    	<td>从业人员(X)</td>
		    	<td>人</td>
		    	<td>X≥2000</td>
		    	<td>100≤X＜2000</td>
		    	<td>10≤X＜100</td>
		    	<td>X＜10</td>
		    </tr>
		    <tr align="center">
		    	<td>信息传输业*</td>
		    	<td>营业收入(Y)</td>
		    	<td>万元</td>
		    	<td>Y≥100000</td>
		    	<td>1000≤Y＜100000</td>
		    	<td>100≤Y＜1000</td>
		    	<td>Y＜100</td>
		    </tr>
		    <tr align="center">
		    	<td>软件和信息技术服务业</td>
		    	<td>从业人员(X)</td>
		    	<td>人</td>
		    	<td>X≥300</td>
		    	<td>100≤X＜300</td>
		    	<td>10≤X＜100</td>
		    	<td>X＜10</td>
		    </tr>
		   <tr align="center">
		    	<td>软件和信息技术服务业</td>
		    	<td>营业收入(Y)</td>
		    	<td>万元</td>
		    	<td>Y≥10000</td>
		    	<td>1000≤Y＜10000</td>
		    	<td>50≤Y＜1000</td>
		    	<td>Y＜50</td>
		    </tr>
		    <tr align="center">
		    	<td>房地产开发经营</td>
		    	<td>营业收入(Y)</td>
		    	<td>万元</td>
		    	<td>Y≥200000</td>
		    	<td>1000≤Y＜200000</td>
		    	<td>100≤Y＜1000</td>
		    	<td>Y＜100</td>

		    </tr>
		    <tr align="center">
		    	<td>房地产开发经营</td>
		    	<td>资产总额(Z)</td>
		    	<td>万元</td>
		    	<td>Z≥10000</td>
		    	<td>5000≤Z＜10000</td>
		    	<td>2000≤Z＜5000</td>
		    	<td>Z＜2000</td>
		    </tr>
		    <tr align="center">
		    	<td>物业管理</td>
		    	<td>从业人员(X)</td>
		    	<td>人</td>
		    	<td>X≥1000</td>
		    	<td>300≤X＜1000</td>
		    	<td>100≤X＜300</td>
		    	<td>X＜100</td>
		    </tr>
		   <tr align="center">
		    	<td>物业管理</td>
		    	<td>营业收入(Y)</td>
		    	<td>万元</td>
		    	<td>Y≥5000</td>
		    	<td>1000≤Y＜5000</td>
		    	<td>500≤Y＜1000</td>
		    	<td>Y＜500</td>
		    </tr>
		    <tr align="center">
		    	<td>租赁和商务服务业</td>
		    	<td>从业人员(X)</td>
		    	<td>人</td>
		    	<td>X≥300</td>
		    	<td>100≤X＜300</td>
		    	<td>10≤X＜100</td>
		    	<td>X＜10</td>
		    </tr>
		    <tr align="center">
		    	<td>租赁和商务服务业</td>
		    	<td>营业收入(Y)</td>
		    	<td>万元</td>
		    	<td>Y≥120000</td>
		    	<td>8000≤Y＜120000</td>
		    	<td>100≤Y＜8000</td>
		    	<td>Y＜100</td>
		    </tr>
		    <tr>
		     <td colspan=7>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;1.大型、中型和小型企业须同时满足所列指标的下限，否则下划一档；微型企业只须满足所列指标中的一项即可。</td>
		    </tr>
		    <tr><td colspan=7>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;2.附表中各行业的范围以《国民经济行业分类》（GB/T4754-2011）为准。带*的项为行业组合类别，其中，工业包括采矿业，制造业，电力、热力、燃气及水生产和供应业；交通运输业包括道路运输业，水上运输业，航空运输业，管道运输业，装卸搬运和运输代理业，不包括铁路运输业；信息传输业包括电信、广播电视和卫星传输服务，互联网和相关服务；其他未列明行业包括科学研究和技术服务业，水利、环境和公共设施管理业，居民服务、修理和其他服务业，社会工作，文化、体育和娱乐业，以及房地产中介服务，其他房地产业等，不包括自有房地产经营活动。</td></tr>
		<tr><td colspan=7>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;3.企业划分指标以现行统计制度为准。（1）从业人员，是指期末从业人员数，没有期末从业人员数的，采用全年平均人员数代替。（2）营业收入，工业、建筑业、限额以上批发和零售业、限额以上住宿和餐饮业以及其他设置主营业务收入指标的行业，采用主营业务收入；限额以下批发与零售业企业采用商品销售额代替；限额以下住宿与餐饮业企业采用营业额代替；农、林、牧、渔业企业采用营业总收入代替；其他未设置主营业务收入的行业，采用营业收入指标。（3）资产总额，采用资产总计代替。</td></tr>
		</table>
	</div>
</div>
</template>
<script setup>

</script>
<style lang="less">
#id_table_cust_detail {
	width: 100%;
	border: 1px solid #99CCFF;
}
#id_table_cust_detail h4{color: rgba(0, 0, 0, 0.9) !important;}
#id_table_cust_detail td{
	padding-left: 10px;
	padding-top: 3px;
	padding-bottom: 3px;
	color: rgba(0, 0, 0, 0.9) !important;
}
#id_table_cust_detail td .mini-textbox-border{
	background: #EEEEEE;
}
#id_table_cust_detail td .mini-buttonedit-border{
	background: #EEEEEE;
}
#id_table_cust_detail .mini-buttonedit-buttons{
	display: none;
}
#id_table_cust_detail .mini-textbox{
	width: 100%;
}
#id_table_cust_detail .mini-buttonedit{
	width: 100%;
}
</style>