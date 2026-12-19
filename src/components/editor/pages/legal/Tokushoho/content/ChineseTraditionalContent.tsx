import { Link } from '@/components/editor/lib/router';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-gray-200 pb-4 last:border-0">
      <h2 className="text-lg font-semibold text-gray-900 mb-2">{title}</h2>
      <div className="text-gray-700">{children}</div>
    </div>
  );
}

export function ChineseTraditionalContent() {
  return (
    <>
      <Section title="服務名稱">
        <p>WHATIF 藝廊、商店、設計編輯及 Premium 服務</p>
      </Section>

      <Section title="聯絡方式">
        <p>電子郵件: contact@whatif-ep.xyz</p>
        <p className="text-sm text-gray-600 mt-1">
          ※原則上透過電子郵件接受諮詢。
        </p>
      </Section>

      <Section title="經營者 / 運營總負責人 / 地址 / 電話號碼">
        <p>如有請求，將立即公開。</p>
      </Section>

      <Section title="銷售價格">
        <p>每款桌布 1 美元，購買時一次付清，不自動續費。</p>
        <p>Premium 每月 3 美元。</p>
        <p className="text-sm text-gray-600 mt-1">
          ※價格含稅。日圓換算金額因匯率而變動。
        </p>
      </Section>

      <Section title="運費">
        <p>數位服務，無運費。</p>
      </Section>

      <Section title="其他費用">
        <p>發卡機構可能收取換匯手續費。</p>
      </Section>

      <Section title="付款方式">
        <p>透過 Stripe 使用信用卡付款。支援的環境下還可使用 Apple Pay、Google Pay 和 Link。</p>
      </Section>

      <Section title="付款時期">
        <p>桌布在購買時一次付清。Premium 在訂閱時首次扣款，此後按月自動續費。</p>
      </Section>

      <Section title="服務提供時期">
        <p>付款完成後可立即使用。</p>
        <p>確認付款後，可從購買成功頁面或電子郵件連結下載。</p>
      </Section>

      <Section title="退貨條款">
        <p id="refunds" className="scroll-mt-24">數位商品原則上不接受因個人因素提出的退換或退款。如遇重複扣款或下載問題，請將購買日期及商品名稱寄至 contact@whatif-ep.xyz。您的法定權利不受影響。</p>
        <p className="mt-2">
          但是，以下情況將考慮退款:
        </p>
        <ul className="list-disc list-inside mt-2 space-y-1 text-gray-700">
          <li>因系統故障長期無法使用服務的情況</li>
          <li>存在明顯的重複收費等帳單錯誤的情況</li>
        </ul>
      </Section>

      <Section title="取消方法">
        <p>可隨時從帳戶設定頁面取消。</p>
        <p className="mt-2 text-gray-700">
          取消手續完成後，下次續訂日起不再收費。在當前計費期間內可繼續使用服務。
        </p>
      </Section>

      <Section title="運行環境">
        <p>推薦使用以下瀏覽器:</p>
        <ul className="list-disc list-inside mt-2 space-y-1 text-gray-700">
          <li>Google Chrome (最新版本)</li>
          <li>Safari (最新版本)</li>
          <li>Microsoft Edge (最新版本)</li>
          <li>Firefox (最新版本)</li>
        </ul>
      </Section>

      <Section title="銷售數量限制">
        <p>無特殊限制。</p>
      </Section>

      <Section title="其他">
        <p>
          請同時查看我們的
          <Link to="/legal/privacy" className="text-blue-600 hover:underline mx-1">
            隱私權政策
          </Link>
          和
          <Link to="/legal/terms" className="text-blue-600 hover:underline ml-1">
            使用條款
          </Link>
          。
        </p>
      </Section>
    </>
  );
}
