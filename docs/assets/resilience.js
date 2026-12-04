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

  const api = {
    evaluateResilience,
    SCENARIOS,
    BACKUP_META,
    QUORUM_RATIOS,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.dreResilience = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
