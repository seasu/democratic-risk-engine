// Systemic democratic risk & institutional dependency stress-test engine (synthetic assumptions only).
// Reuses generic arithmetic from threshold.js; never encodes binding legal rulings or live status.
'use strict';

(function (root) {
  function resolveThreshold() {
    if (typeof root.threshold === 'function') return root.threshold;
    if (typeof require === 'function') {
      return require('./threshold.js').threshold;
    }
    throw new Error('threshold.js must be loaded before resilience.js');
  }

  const QUORUM_RATIOS = {
    half: { numerator: 1, divisor: 2, strict: false, label: '至少二分之一（含半數）' },
    majority: { numerator: 1, divisor: 2, strict: true, label: '嚴格過半（超過半數）' },
    'two-thirds': { numerator: 2, divisor: 3, strict: false, label: '至少三分之二' },
  };

  const BACKUP_META = {
    none: {
      id: 'none',
      name: '無備援機制',
      restoresVoting: false,
      oversightRisk: false,
      legitimacy: '完全仰賴定期提名與同意程序。',
      independence: '高（無行政單方介入）。',
      sunset: '不適用。',
      abuseRisk: '無行政規避風險，但長期僵局時存在單點功能受限風險。',
    },
    acting_chair: {
      id: 'acting_chair',
      name: '臨時代理（僅限行政維運）',
      restoresVoting: false,
      oversightRisk: false,
      legitimacy: '依組織法代理條款維持日常行政，不取代合議制決議。',
      independence: '中高（不改變委員合議組成）。',
      sunset: '至新任首長就職為止。',
      abuseRisk: '低；但無法補足合議制委員決議門檻。',
    },
    limited_holdover: {
      id: 'limited_holdover',
      name: '有限延任（附法定落日）',
      restoresVoting: true,
      oversightRisk: false,
      legitimacy: '原任委員曾獲完整同意程序，於法定期限內暫續職權。',
      independence: '中高（須明定最長期限與再提名義務）。',
      sunset: '須設明確上限（例如 6 個月）及強制審查時程。',
      abuseRisk: '中低；若未設上限可能變相無限延任。',
    },
    prevetted_reserve: {
      id: 'prevetted_reserve',
      name: '事先審查備援名單',
      restoresVoting: true,
      oversightRisk: false,
      legitimacy: '備援人選已先經立法同意審查，缺額時依序遞補。',
      independence: '高（仍具事前民主授權與透明名單）。',
      sunset: '遞補至原缺額完成正式任命為止。',
      abuseRisk: '低；需防範名單久未更新或名單耗盡。',
    },
    alternate_selector: {
      id: 'alternate_selector',
      name: '替代選任機制（逾期觸發）',
      restoresVoting: true,
      oversightRisk: false,
      legitimacy: '僵局逾法定期間後，由另一憲法／法定機關接手選任。',
      independence: '高（維持跨機關制衡，如德國 2024 憲法法院改革討論）。',
      sunset: '僅於原同意程序逾期失能時觸發，不可日常取代。',
      abuseRisk: '中低；須審慎設計啟動門檻與司法救濟，且不直接照搬兩院制。',
    },
    unlimited_executive_interim: {
      id: 'unlimited_executive_interim',
      name: '無期限行政單方代理（反向風險示意）',
      restoresVoting: true,
      oversightRisk: true,
      legitimacy: '未經立法同意即行使表決權，民主正當性薄弱。',
      independence: '低（提名端單方掌控人選與任期）。',
      sunset: '無明確期限與退出條件。',
      abuseRisk: '高：行政端可能刻意延誤正式提名，藉備援規避立法監督！',
    },
  };

  const SCENARIOS = [
    {
      id: 'normal-rotation',
      title: '正常輪替（無失能反例）',
      tag: '反例 · 正常運作',
      summary: '提名準時且完成同意審查，任期平順交接，沒有連鎖影響。',
      params: {
        statutorySeats: 11,
        activeSeats: 10,
        expiringSeats: 4,
        nominationStatus: 'on_time',
        confirmationStatus: 'confirmed',
        quorumRule: 'half',
        denominatorBasis: 'statutory',
        backupMechanism: 'none',
        remedyOrganStatus: 'functional',
      },
    },
    {
      id: 'nomination-delay',
      title: '行政提名延誤',
      tag: '單端延誤',
      summary: '任期屆滿前提名端未及時送出人選，即使審議端未否決，在任人數仍跌破假設門檻。',
      params: {
        statutorySeats: 11,
        activeSeats: 10,
        expiringSeats: 5,
        nominationStatus: 'delayed',
        confirmationStatus: 'no_vote_overdue',
        quorumRule: 'half',
        denominatorBasis: 'statutory',
        backupMechanism: 'acting_chair',
        remedyOrganStatus: 'functional',
      },
    },
    {
      id: 'repeated-rejection',
      title: '反覆合法否決',
      tag: '合法否決 ≠ 違法',
      summary: '提名準時送出但經審議端反覆否決；否決本身屬合法職權，但長期未補實仍使決議功能受限。',
      params: {
        statutorySeats: 11,
        activeSeats: 9,
        expiringSeats: 4,
        nominationStatus: 'on_time',
        confirmationStatus: 'rejected_repeatedly',
        quorumRule: 'half',
        denominatorBasis: 'statutory',
        backupMechanism: 'none',
        remedyOrganStatus: 'functional',
      },
    },
    {
      id: 'overdue-no-vote',
      title: '逾期不表決',
      tag: '程序僵局',
      summary: '提名案長期未排審與表決，到期缺額累積至低於重大爭議門檻，但救濟機關仍正常運作。',
      params: {
        statutorySeats: 11,
        activeSeats: 10,
        expiringSeats: 4,
        nominationStatus: 'on_time',
        confirmationStatus: 'no_vote_overdue',
        quorumRule: 'two-thirds',
        denominatorBasis: 'statutory',
        backupMechanism: 'none',
        remedyOrganStatus: 'functional',
      },
    },
    {
      id: 'limited-backup-recovery',
      title: '有限備援啟動（恢復運作）',
      tag: '反例 · 合法備援',
      summary: '面臨逾期未決時，啟動具落日條款的有限延任或預審備援名單，維持合議決議並保留監督。',
      params: {
        statutorySeats: 11,
        activeSeats: 10,
        expiringSeats: 5,
        nominationStatus: 'on_time',
        confirmationStatus: 'no_vote_overdue',
        quorumRule: 'half',
        denominatorBasis: 'statutory',
        backupMechanism: 'limited_holdover',
        remedyOrganStatus: 'functional',
      },
    },
    {
      id: 'executive-bypass-risk',
      title: '備援權力濫用（反向風險）',
      tag: '監督失衡反例',
      summary: '若允許無期限行政指派代理行使表決權，表面上席次足夠，卻產生行政權規避國會同意權的風險。',
      params: {
        statutorySeats: 11,
        activeSeats: 10,
        expiringSeats: 5,
        nominationStatus: 'delayed',
        confirmationStatus: 'no_vote_overdue',
        quorumRule: 'half',
        denominatorBasis: 'statutory',
        backupMechanism: 'unlimited_executive_interim',
        remedyOrganStatus: 'functional',
      },
    },
    {
      id: 'dual-organ-cascade',
      title: '雙機關連鎖壓力測試',
      tag: '共同原因連鎖',
      summary: '核心合議機關與憲法／司法救濟機關同時受限於缺額或高門檻，使爭議無法進入合法救濟修復。',
      params: {
        statutorySeats: 11,
        activeSeats: 9,
        expiringSeats: 4,
        nominationStatus: 'on_time',
        confirmationStatus: 'no_vote_overdue',
        quorumRule: 'half',
        denominatorBasis: 'statutory',
        backupMechanism: 'none',
        remedyOrganStatus: 'constrained',
      },
    },
  ];

  function evaluateResilience(input = {}) {
    const thresholdFn = resolveThreshold();
    const {
      statutorySeats,
      activeSeats,
      expiringSeats,
      nominationStatus = 'on_time',
      confirmationStatus = 'confirmed',
      quorumRule = 'half',
      denominatorBasis = 'statutory',
      backupMechanism = 'none',
      remedyOrganStatus = 'functional',
    } = input;

    // Actor/party labels are intentionally ignored in every calculation (party-swap symmetry invariant).
    const validInts = [statutorySeats, activeSeats, expiringSeats].every(Number.isSafeInteger);
    if (
      !validInts ||
      statutorySeats < 1 ||
      statutorySeats > 100 ||
      activeSeats < 0 ||
      activeSeats > statutorySeats ||
      expiringSeats < 0 ||
      expiringSeats > activeSeats ||
      !QUORUM_RATIOS[quorumRule] ||
      !BACKUP_META[backupMechanism] ||
      !['on_time', 'delayed', 'missing', 'unknown'].includes(nominationStatus) ||
      !['confirmed', 'rejected_repeatedly', 'no_vote_overdue', 'unknown'].includes(confirmationStatus) ||
      !['statutory', 'active_with_floor', 'unknown'].includes(denominatorBasis) ||
      !['functional', 'constrained', 'unknown'].includes(remedyOrganStatus)
    ) {
      return {
        status: 'invalid',
        label: '輸入參數不合法',
        badge: '! 參數不合法',
        summary: '請確認法定編制、期初在任與到期席次的範圍（到期數不可超過在任數，在任數不可超過法定編制）。',
        postTransitionSeats: null,
        thresholdCheck: { status: 'invalid' },
        dependencyChain: [],
        backup: BACKUP_META[backupMechanism] || null,
        limitations: ['輸入未通過基本數值或選項檢查。'],
      };
    }

    const ratio = QUORUM_RATIOS[quorumRule];
    const backup = BACKUP_META[backupMechanism];
    const remainingSeats = activeSeats - expiringSeats;

    // Step 1: Appointment / transition chain
    let appointmentState = 'ok';
    let appointmentText = '';
    let baseSeats = activeSeats;
    let appointmentUnknown = false;

    if (expiringSeats === 0) {
      appointmentState = 'ok';
      appointmentText = `本輪無任期屆滿席次，維持期初 ${activeSeats} / ${statutorySeats} 席在任。`;
    } else if (nominationStatus === 'unknown' || confirmationStatus === 'unknown') {
      appointmentUnknown = true;
      appointmentState = 'unknown';
      appointmentText = '提名進度或同意權審議結果未知，無法推算轉銜後的在任席次。';
      baseSeats = null;
    } else if (nominationStatus === 'delayed' || nominationStatus === 'missing') {
      baseSeats = remainingSeats;
      appointmentState = 'warn';
      appointmentText =
        nominationStatus === 'missing'
          ? `提名端尚未提出 ${expiringSeats} 席繼任人選，任期屆滿後在任席次由 ${activeSeats} 席降至 ${baseSeats} 席。`
          : `提名端送件延誤，${expiringSeats} 席於到期日尚未補實，在任席次暫降至 ${baseSeats} 席。`;
    } else if (confirmationStatus === 'confirmed') {
      baseSeats = activeSeats;
      appointmentState = 'ok';
      appointmentText = `提名準時且完成同意審查，${expiringSeats} 席順利交接，維持 ${baseSeats} / ${statutorySeats} 席在任。`;
    } else if (confirmationStatus === 'rejected_repeatedly') {
      baseSeats = remainingSeats;
      appointmentState = 'warn';
      appointmentText = `審議端依職權反覆否決提名（合法否決不等同違法），但 ${expiringSeats} 席尚未補實，在任席次降至 ${baseSeats} 席。`;
    } else {
      baseSeats = remainingSeats;
      appointmentState = 'warn';
      appointmentText = `提名案逾期未完成表決，${expiringSeats} 席到期懸缺，在任席次由 ${activeSeats} 席降至 ${baseSeats} 席。`;
    }

    // Step 2: Backup mechanism effect & reverse oversight check
    const vacancyCreated = !appointmentUnknown && baseSeats < activeSeats;
    let effectiveSeats = baseSeats;
    let backupState = 'ok';
    let backupText = '';
    let oversightRisk = false;

    if (appointmentUnknown) {
      backupState = 'unknown';
      backupText = `目前設定「${backup.name}」，但因轉銜席次未知，無法判定備援是否啟動。`;
    } else if (!vacancyCreated) {
      backupState = 'ok';
      backupText = '本輪未出現缺額，無須啟動備援機制。';
    } else if (backup.oversightRisk) {
      effectiveSeats = activeSeats;
      oversightRisk = true;
      backupState = 'risk';
      backupText = `啟動「${backup.name}」後雖可維持 ${effectiveSeats} 席表決，但缺乏期限與立法同意程序，產生行政端藉備援規避監督的反向風險。`;
    } else if (backup.restoresVoting) {
      effectiveSeats = activeSeats;
      backupState = 'ok';
      backupText = `啟動「${backup.name}」，在明確落日與監督條件下暫維 ${effectiveSeats} 席合議運作。`;
    } else if (backup.id === 'acting_chair') {
      backupState = 'warn';
      backupText = `僅啟動「${backup.name}」維持日常行政，無法補足合議委員席次（仍為 ${effectiveSeats} 席）。`;
    } else {
      backupState = 'warn';
      backupText = `未配置備援機制，缺額直接反映在可用表決席次（${effectiveSeats} 席）。`;
    }

    // Step 3: Quorum & denominator threshold evaluation (delegating to shared threshold())
    let thresholdCheck;
    let quorumState = 'unknown';
    let quorumText = '';
    const statutoryFloor = Math.ceil(statutorySeats / 2);

    if (denominatorBasis === 'unknown' || appointmentUnknown) {
      thresholdCheck = thresholdFn({
        denominator: null,
        numerator: ratio.numerator,
        divisor: ratio.divisor,
        strict: ratio.strict,
        observed: effectiveSeats,
      });
      quorumState = 'unknown';
      quorumText =
        denominatorBasis === 'unknown'
          ? '適用分母（法定總額或現有在任數）尚未確認，依 DRE 規則標示為「未知」，不代為假定。'
          : '轉銜後在任席次未知，無法套用門檻算術。';
    } else if (denominatorBasis === 'statutory') {
      thresholdCheck = thresholdFn({
        denominator: statutorySeats,
        numerator: ratio.numerator,
        divisor: ratio.divisor,
        strict: ratio.strict,
        observed: effectiveSeats,
      });
      if (thresholdCheck.status === 'met') {
        quorumState = 'ok';
        quorumText = `假設以法定編制 ${statutorySeats} 席為分母、採「${ratio.label}」，最低需 ${thresholdCheck.required} 席；目前可用 ${effectiveSeats} 席，符合假設門檻。`;
      } else {
        quorumState = 'fail';
        quorumText = `假設以法定編制 ${statutorySeats} 席為分母、採「${ratio.label}」，最低需 ${thresholdCheck.required} 席；目前僅 ${effectiveSeats} 席，尚缺 ${thresholdCheck.required - effectiveSeats} 席。`;
      }
    } else {
      // active_with_floor: synthetic model reflecting denominator=active seats subject to statutory minimum floor
      const floorCheck = thresholdFn({
        denominator: statutorySeats,
        numerator: 1,
        divisor: 2,
        strict: false,
        observed: effectiveSeats,
      });
      const activeQuorum = effectiveSeats > 0
        ? thresholdFn({
            denominator: effectiveSeats,
            numerator: ratio.numerator,
            divisor: ratio.divisor,
            strict: ratio.strict,
            observed: effectiveSeats,
          })
        : { status: 'not_met', required: statutoryFloor };
      const requiredEffective = Math.max(statutoryFloor, activeQuorum.required || statutoryFloor);
      const metBoth = floorCheck.status === 'met' && effectiveSeats >= requiredEffective;
      thresholdCheck = { status: metBoth ? 'met' : 'not_met', required: requiredEffective };
      if (metBoth) {
        quorumState = 'ok';
        quorumText = `假設以現有在任數為分母並設法定底線 ${statutoryFloor} 席（非正式函釋編碼）；目前可用 ${effectiveSeats} 席，符合假設門檻。`;
      } else {
        quorumState = 'fail';
        quorumText = `假設以現有在任數為分母並設法定底線 ${statutoryFloor} 席；目前僅 ${effectiveSeats} 席，低於底線 ${requiredEffective} 席，決議功能受限。`;
      }
    }

    // Step 4: Downstream & judicial/constitutional remedy dependency
    let remedyState = 'ok';
    let remedyText = '';
    if (remedyOrganStatus === 'unknown') {
      remedyState = 'unknown';
      remedyText = '司法／憲法救濟機關現況未知，尚無法確認爭議發生時是否具備即時救濟路徑。';
    } else if (remedyOrganStatus === 'constrained') {
      remedyState = 'fail';
      remedyText = '司法／憲法救濟機關同時處於受限狀態；若本機關發生爭議或停擺，外部救濟與修復路徑也將受阻。';
    } else {
      remedyState = 'ok';
      remedyText = '司法／憲法救濟機關正常運作；即使單一機關出現爭議或受限，仍保有合法救濟與制度修復途徑。';
    }

    // Overall systemic status synthesis
    let status = 'unknown';
    let label = '未知：關鍵條件不足';
    let badge = '? 資料或分母未知';
    let summary = '';

    if (oversightRisk) {
      status = 'oversight_risk';
      label = remedyOrganStatus === 'constrained'
        ? '反向監督風險且救濟受限'
        : '反向監督風險（行政規避同意權）';
      badge = '◆ 監督失衡風險';
      summary =
        remedyOrganStatus === 'constrained'
          ? '無期限行政代理看似補足席次，卻繞過立法監督，且外部救濟機關同受限，形成高度制衡缺口。'
          : '表面上合議席次維持足夠，但無期限行政代理可能使行政端規避國會同意權，屬制度修復設計必須防範的反向風險。';
    } else if (quorumState === 'unknown') {
      status = 'unknown';
      label = '未知：適用分母或席次未明';
      badge = '? 保留未知';
      summary = '缺少適用分母或轉銜席次等關鍵條件，因此不輸出假性風險結論；查證法源與人數後再重新驗算。';
    } else if (quorumState === 'fail' && remedyOrganStatus === 'constrained') {
      status = 'cascading_risk';
      label = '連鎖失能風險（多機關同時受限）';
      badge = '✕ 連鎖失能風險';
      summary = '核心機關跌破假設決議門檻，且司法／憲法救濟機關同步受限，使日常運作與合法修復路徑同時卡住。';
    } else if (quorumState === 'fail') {
      status = 'constrained';
      label = remedyOrganStatus === 'unknown'
        ? '單一機關功能受限（救濟狀態未知）'
        : '單一機關功能受限（具外部救濟路徑）';
      badge = '◆ 功能受限';
      summary =
        remedyOrganStatus === 'unknown'
          ? '在此假設條件下合議決議受限，且外部救濟機關狀態尚未查明；須補齊來源後評估是否擴大。'
          : '在此假設條件下本機關決議功能受限，但外部救濟與合法修法／提名程序仍可運作，不等於必然全面失能。';
    } else {
      status = 'operational';
      label = vacancyCreated && backup.restoresVoting
        ? '暫維正常運作（有限備援啟動）'
        : '正常運作（無連鎖失能）';
      badge = '✓ 正常運作';
      summary =
        vacancyCreated && backup.restoresVoting
          ? '雖發生任期銜接缺額，但因設有具落日與監督條件的合法備援，合議運作得以延續並保留正式任命壓力。'
          : '本輪任期交接與席次符合假設門檻，制度依賴鏈運作平順，未出現功能受限或連鎖失能。';
    }

    return {
      status,
      label,
      badge,
      summary,
      postTransitionSeats: effectiveSeats,
      baseSeats,
      statutorySeats,
      thresholdCheck,
      oversightRisk,
      remedyBlocked: remedyOrganStatus === 'constrained',
      dependencyChain: [
        { step: 1, node: '提名與同意鏈', state: appointmentState, explanation: appointmentText },
        { step: 2, node: '備援與監督檢核', state: backupState, explanation: backupText },
        { step: 3, node: '決議門檻算術', state: quorumState, explanation: quorumText },
        { step: 4, node: '救濟與連鎖影響', state: remedyState, explanation: remedyText },
      ],
      backup,
      limitations: [
        '此為合成制度情境壓力測試，並非對任何真實機關現況、違法性或特定政黨動機的判定。',
        '規則對稱設計：互換行政／立法方角色標籤不改變任何運算結果。',
        '缺額不等同停擺，合法否決不等同違法；真實機關判斷仍須以有效法規、官方法源與會議紀錄為準。',
      ],
    };
  }

  const CASCADE_SCENARIOS = [
    {
      id: 'baseline-healthy',
      title: '正常運作（反例）',
      tag: '反例 · 運作正常',
      riskRef: 'risk-cascade',
      summary: '大法官、中選會與 NCC 均達假設門檻，公共資訊渠道正常，沒有連鎖風險。',
      params: {
        courtSeats: 15,
        courtQuorum: 10,
        cecSeats: 10,
        cecQuorum: 6,
        nccSeats: 7,
        nccQuorum: 4,
        budgetInfo: 'normal',
        backupMechanism: 'none',
      },
    },
    {
      id: 'single-cec-stalled',
      title: '中選會單點缺額（可救濟）',
      tag: '單機關承壓',
      riskRef: 'risk-cec',
      summary: '中選會委員跌破假設決議門檻，但憲法法庭與其他機關正常運作，仍有合法救濟與修法修復路徑。',
      params: {
        courtSeats: 15,
        courtQuorum: 10,
        cecSeats: 4,
        cecQuorum: 6,
        nccSeats: 6,
        nccQuorum: 4,
        budgetInfo: 'normal',
        backupMechanism: 'none',
      },
    },
    {
      id: 'cec-court-lock',
      title: '中選會 × 大法官雙重鎖死',
      tag: '救濟網斷裂',
      riskRef: 'risk-court',
      summary: '選務委員缺額受限，同時憲法法庭大法官亦不足假設評議門檻——日常決議與最終憲法救濟同步卡住。',
      params: {
        courtSeats: 8,
        courtQuorum: 10,
        cecSeats: 4,
        cecQuorum: 6,
        nccSeats: 6,
        nccQuorum: 4,
        budgetInfo: 'normal',
        backupMechanism: 'none',
      },
    },
    {
      id: 'tri-organ-cascade',
      title: '大法官 × 中選會 × NCC × 預算連鎖',
      tag: '系統性危機',
      riskRef: 'risk-cascade',
      summary: '共同的提名同意僵局使憲法法庭、中選會與 NCC 同步缺額，再疊加公共資訊缺乏替代渠道，形成系統性憲政韌性危機。',
      params: {
        courtSeats: 8,
        courtQuorum: 10,
        cecSeats: 4,
        cecQuorum: 6,
        nccSeats: 3,
        nccQuorum: 4,
        budgetInfo: 'constrained_no_alt',
        backupMechanism: 'none',
      },
    },
    {
      id: 'budget-cut-counterexample',
      title: '預算變動反例（服務未受損）',
      tag: '反例 · 不推定危機',
      riskRef: 'risk-budget',
      summary: '公共宣導預算部分刪減或凍結，但機關以替代渠道維持必要資訊觸及且三大合議機關正常——預算刪減不等於民主受損。',
      params: {
        courtSeats: 15,
        courtQuorum: 10,
        cecSeats: 10,
        cecQuorum: 6,
        nccSeats: 7,
        nccQuorum: 4,
        budgetInfo: 'reduced_with_alt',
        backupMechanism: 'none',
      },
    },
    {
      id: 'backup-recovery',
      title: '啟動有限合法備援（韌性恢復）',
      tag: '合法修復路徑',
      riskRef: 'risk-cascade',
      summary: '面對大法官、中選會與 NCC 任期銜接缺額，透過具法定落日的有限延任或預審備援名單暫維運作並保留國會監督。',
      params: {
        courtSeats: 8,
        courtQuorum: 10,
        cecSeats: 4,
        cecQuorum: 6,
        nccSeats: 3,
        nccQuorum: 4,
        budgetInfo: 'normal',
        backupMechanism: 'limited_holdover',
      },
    },
    {
      id: 'executive-bypass',
      title: '無期限行政代理（反向風險）',
      tag: '監督失衡反例',
      riskRef: 'risk-cascade',
      summary: '若允許行政端單方無限期指派代理行使合議表決，表面上席次補足，實質上卻架空國會同意權監督。',
      params: {
        courtSeats: 8,
        courtQuorum: 10,
        cecSeats: 4,
        cecQuorum: 6,
        nccSeats: 3,
        nccQuorum: 4,
        budgetInfo: 'normal',
        backupMechanism: 'unlimited_executive_interim',
      },
    },
  ];

  function evalOrgan(name, seats, quorum, statutoryMax, backup) {
    if (seats === 'unknown' || quorum === 'unknown') {
      return {
        name,
        state: 'unknown',
        badge: '? 未知',
        seats: null,
        quorum: quorum === 'unknown' ? null : quorum,
        statutoryMax,
        detail: '在任人數或適用門檻為未知，不推定達標或停擺。',
      };
    }
    if (
      !Number.isSafeInteger(seats) ||
      !Number.isSafeInteger(quorum) ||
      seats < 0 ||
      seats > statutoryMax ||
      quorum < 1 ||
      quorum > statutoryMax
    ) {
      return {
        name,
        state: 'invalid',
        badge: '! 不合法',
        seats,
        quorum,
        statutoryMax,
        detail: '席次或門檻超出合理範圍。',
      };
    }
    if (seats >= quorum) {
      return {
        name,
        state: 'ok',
        badge: '✓ 達假設門檻',
        seats,
        quorum,
        statutoryMax,
        detail: `假設在任 ${seats} / ${statutoryMax} 席（達假設門檻 ${quorum} 席）。`,
      };
    }
    if (backup.oversightRisk) {
      return {
        name,
        state: 'risk',
        badge: '! 監督失衡',
        seats,
        quorum,
        statutoryMax,
        detail: `原僅 ${seats} 席低於 ${quorum} 席，雖由行政單方代理補位，卻衍生規避國會監督風險。`,
      };
    }
    if (backup.restoresVoting) {
      return {
        name,
        state: 'recovered',
        badge: '✓ 備援維運',
        seats,
        quorum,
        statutoryMax,
        detail: `原僅 ${seats} 席低於 ${quorum} 席，暫由「${backup.name}」維持決議並受期限監督。`,
      };
    }
    return {
      name,
      state: 'constrained',
      badge: '✕ 決議受限',
      seats,
      quorum,
      statutoryMax,
      detail: `假設在任 ${seats} / ${statutoryMax} 席，低於假設門檻 ${quorum} 席，核心合議決議受限。`,
    };
  }

  function evaluateConstitutionalCascade(input = {}) {
    const {
      courtSeats = 15,
      courtQuorum = 10,
      cecSeats = 10,
      cecQuorum = 6,
      nccSeats = 7,
      nccQuorum = 4,
      budgetInfo = 'normal',
      backupMechanism = 'none',
    } = input;

    // Actor/party labels are intentionally ignored (party-swap symmetry invariant).
    const backup = BACKUP_META[backupMechanism];
    if (
      !backup ||
      !['normal', 'reduced_with_alt', 'constrained_no_alt', 'unknown'].includes(budgetInfo)
    ) {
      return {
        status: 'invalid',
        label: '輸入參數不合法',
        badge: '! 參數不合法',
        summary: '請確認各機關假設席次、預算狀態與備援機制選項。',
        organs: {},
        cascades: [],
        limitations: ['輸入未通過基本選項檢查。'],
      };
    }

    const court = evalOrgan('憲法法庭（大法官）', courtSeats, courtQuorum, 15, backup);
    const cec = evalOrgan('中選會（選務委員）', cecSeats, cecQuorum, 11, backup);
    const ncc = evalOrgan('NCC（通訊傳播委員）', nccSeats, nccQuorum, 7, backup);

    if ([court, cec, ncc].some(o => o.state === 'invalid')) {
      return {
        status: 'invalid',
        label: '輸入參數不合法',
        badge: '! 參數不合法',
        summary: '請確認各機關在任席次與假設門檻皆在法定編制合理範圍內。',
        organs: { court, cec, ncc },
        cascades: [],
        limitations: ['席次或門檻超出合理範圍。'],
      };
    }

    const budgetMap = {
      normal: {
        name: '公共資訊與預算',
        state: 'ok',
        badge: '✓ 運作正常',
        detail: '預算執行與必要公共資訊渠道運作平順。',
      },
      reduced_with_alt: {
        name: '公共資訊與預算',
        state: 'ok',
        badge: '✓ 反例・替代維持',
        detail: '預算雖有刪減或凍結，但機關透過既有替代渠道維持必要資訊觸及，不直接推定功能受損。',
      },
      constrained_no_alt: {
        name: '公共資訊與預算',
        state: 'constrained',
        badge: '✕ 資訊觸及受限',
        detail: '關鍵預算凍結／撥付受限且缺乏替代傳播渠道，必要公共告知與即時澄清能力承壓。',
      },
      unknown: {
        name: '公共資訊與預算',
        state: 'unknown',
        badge: '? 影響待查',
        detail: '預算版本與實際服務觸及證據尚未查齊，保留未知狀態。',
      },
    };
    const budget = budgetMap[budgetInfo];

    const organs = { court, cec, ncc, budget };
    const constrainedOrgans = [court, cec, ncc].filter(o => o.state === 'constrained');
    const unknownPillars = [court, cec, ncc, budget].filter(o => o.state === 'unknown');
    const recoveredOrgans = [court, cec, ncc].filter(o => o.state === 'recovered');
    const cascades = [];

    if (backup.oversightRisk) {
      cascades.push({
        id: 'oversight-bypass',
        severity: 'risk',
        title: '反向風險：行政權規避國會監督',
        detail: '無期限行政單方代理雖在表面上補足席次，但跳過立法同意程序，破壞權力分立與獨立機關正當性。',
      });
    }

    if (court.state === 'constrained' && (cec.state === 'constrained' || ncc.state === 'constrained')) {
      const affected = [cec, ncc].filter(o => o.state === 'constrained').map(o => o.name.split('（')[0]).join('、');
      cascades.push({
        id: 'remedy-severed',
        severity: 'fail',
        title: `最終救濟網斷裂：${affected} × 憲法法庭雙重鎖死`,
        detail: `${affected}已無法正常決議，而作為憲政爭議最終仲裁者的憲法法庭同時低於假設門檻，使爭議失去合法司法救濟通道。`,
      });
    }

    if (cec.state === 'constrained' && ncc.state === 'constrained') {
      cascades.push({
        id: 'election-media-common-cause',
        severity: 'fail',
        title: '共同原因失效：選務（中選會）× 通訊監管（NCC）同步卡關',
        detail: '兩個獨立機關仰賴同一套提名與同意鏈，同步缺額時將使選舉程序公告與媒體／廣電監管雙雙承壓。',
      });
    }

    if (budget.state === 'constrained' && (ncc.state === 'constrained' || cec.state === 'constrained')) {
      cascades.push({
        id: 'info-resilience-squeeze',
        severity: 'warn',
        title: '公共資訊韌性雙重夾擊：預算受限 × 獨立機關缺額',
        detail: '必要公共資訊觸及渠道受限，又逢通訊監管或選務機關運作受限，將削弱緊急澄清與選務告知能力。',
      });
    }

    if (recoveredOrgans.length > 0 && !backup.oversightRisk) {
      cascades.push({
        id: 'legal-backup-active',
        severity: 'ok',
        title: `合法備援切斷連鎖：${backup.name}`,
        detail: `已針對 ${recoveredOrgans.map(o => o.name.split('（')[0]).join('、')} 暫時恢復基本合議能力；須搭配法定落日與強制審查期限防止長期化。`,
      });
    }

    if (budgetInfo === 'reduced_with_alt' && constrainedOrgans.length === 0 && !backup.oversightRisk) {
      cascades.push({
        id: 'budget-counterexample',
        severity: 'ok',
        title: '重要反例：預算變動不等於制度失能',
        detail: '刪減或凍結若可由效率改善與替代渠道維持服務，不應武斷判定為民主危機；仍須持續追蹤實際觸及證據。',
      });
    }

    const totalConstrained = constrainedOrgans.length + (budget.state === 'constrained' ? 1 : 0);
    let status, label, badge, summary;
    if (backup.oversightRisk) {
      status = 'oversight_risk';
      label = '反向監督失衡風險';
      badge = '! 監督失衡風險';
      summary = '雖透過行政單方無期限代理維持表面運作，卻造成行政權規避國會監督的反向制度風險；合法備援必須附明確落日與監督機制。';
    } else if (totalConstrained >= 3) {
      status = 'systemic_crisis';
      label = '系統性憲政韌性危機';
      badge = '✕ 系統性連鎖危機';
      summary = '三個以上憲政與獨立機關環節在同一套人事／資源依賴下同步受限，救濟與公共資訊韌性同時承壓，已超出單一機關可自行消化的範圍。';
    } else if (totalConstrained === 2) {
      status = 'cascading_risk';
      label = court.state === 'constrained'
        ? '雙重鎖死危機（憲法救濟網斷裂）'
        : '跨機關雙重連鎖風險';
      badge = '✕ 雙重連鎖風險';
      summary = court.state === 'constrained'
        ? '獨立機關與憲法法庭同步低於假設門檻，使日常運作與最終憲法救濟同時受阻；須及時透過合法提名審查或附落日備援修復。'
        : '兩個關鍵制度環節同時受限並產生交互影響；若未及時透過合法提名、審查或具落日條款的備援修復，風險可能持續擴大。';
    } else if (totalConstrained === 1) {
      status = 'constrained';
      const targetName = (constrainedOrgans[0] || budget).name;
      label = `單點承壓：${targetName}（尚具外部救濟）`;
      badge = '◆ 單點功能承壓';
      summary = `${targetName}在此假設情境下受限，但其他憲政機關（特別是救濟與監督機制）仍正常運作，不等於全面失能。`;
    } else if (unknownPillars.length > 0) {
      status = 'unknown';
      label = '部分關鍵機關資料未知';
      badge = '? 狀態未知';
      summary = `${unknownPillars.map(o => o.name).join('、')}之在任人數、適用門檻或實際影響尚未查明，誠實標示未知而不臆測正常或危機。`;
    } else if (recoveredOrgans.length > 0) {
      status = 'operational';
      label = '合法備援維運中（已阻斷連鎖）';
      badge = '✓ 備援維運中';
      summary = '雖出現多機關任期銜接缺額，但因啟動附落日與監督條件的合法備援，成功避免憲政救濟網斷裂。';
    } else {
      status = 'operational';
      label = '整體憲政運作正常（反例）';
      badge = '✓ 整體運作正常';
      summary = '憲法法庭、中選會、NCC 均達假設門檻，公共資訊渠道亦維持運作，無跨機關連鎖失能風險。';
    }

    return {
      status,
      label,
      badge,
      summary,
      organs,
      cascades,
      backup,
      constrainedCount: constrainedOrgans.length + (budget.state === 'constrained' ? 1 : 0),
      limitations: [
        '所有席次、門檻與預算條件均為「合成壓力測試假設」，並非對任何真實機關現況、法定分母解釋或政黨動機之正式判定。',
        '規則完全對稱：互換執政／在野陣營視角不影響任何系統性風險結論。',
        '缺額不等同停擺、合法否決不等同違法、預算刪減不等同服務受損；真實判斷須依最新官方法源與實證紀錄。',
      ],
    };
  }

  const api = {
    evaluateResilience,
    evaluateConstitutionalCascade,
    SCENARIOS,
    CASCADE_SCENARIOS,
    BACKUP_META,
    QUORUM_RATIOS,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.dreResilience = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

