# 梱包仕様 PoC（poc2）設計書

## 1. 概要

本システムは、**静的リアクティブフォーム（HTML 手書き + `FormGroup`）** を採用した Angular アプリケーションの PoC です。
`poc1`（モデル駆動型フォーム）との実装方法の比較検討を目的としており、画面表示・入力制約・バリデーション・出力データの構造は `poc1` と完全に同一です。

---

## 2. `poc1`（モデル駆動）との主な違い

| 比較項目 | `poc1`（モデル駆動型） | `poc2`（静的リアクティブフォーム） |
| :--- | :--- | :--- |
| **データモデルの形式** | クラス継承（`PackingSpec` 基底クラス + 派生クラス2種 + 派生不可クラス2種） | 軽量な `interface`（`PackingSpecBase`, `CustomerDeliverySpec`, `ProcurementSpec`） |
| **`core/models/` フォルダ** | あり（モデル・制約・フォームスキーマを集約） | **なし**（型定義・制約はフォームコンポーネント内に統合） |
| **HTML テンプレート** | `@for` を使ってモデル定義から動的生成 | 各 `<input>` 要素を 1 項目ずつ静的に記述 |
| **タブ内の項目切り替え** | `activeTabFields()` でモデルの配列を切り替え | `@if (activeTab() === 'customer')` で HTML を直接分岐 |
| **送信時の出力データ** | 各クラスのインスタンス（`new CustomerDeliverySpec(...)` 等） | 同じプロパティ構造を持つプレーンオブジェクト |
| **項目追加時の修正箇所** | 主にモデル側（`FORM_FIELDS`）のみ | コンポーネント TS（`FormGroup`・型）と HTML の両方 |

---

## 3. ディレクトリ構成と責務

| パス | 役割 |
| :--- | :--- |
| `src/app/core/services/` | 外部データ取得・共通ロジック（`ProjectNumberService`） |
| `src/app/shared/components/packing-spec-form/` | 型定義・入力制約・`FormGroup`・HTML テンプレート・CSS をすべて集約 |
| `src/app/shared/directives/` | 入力フォーマットディレクティブ（`PartNumberFormatDirective`） |
| `public/data/` | 静的テキストデータ（`project-numbers.txt`：有効なプロジェクトNo 100件） |

---

## 4. 静的リアクティブフォームの実装詳細

### 4.1 型定義と入力制約の集約
`core/models/` を解体し、`packing-spec-form.component.ts` 内に以下の型定義と制限定数を直接配置しています。

- **`PackingSpecBase`**: 共通項目（`projectNo`, `partNumber`, `partName`, `shipFrom`, `shipTo`, `capacity`）
- **`CustomerDeliverySpec`**: 得意先納入仕様（`customerPartNumber`, `vehicleModel` を拡張）
- **`ProcurementSpec`**: 調達仕様（`isReturnableBoxRented`, `rentalFeeJpy` を拡張）

### 4.2 フォーム構築とテンプレート
- **`FormGroup`（TS）**: `this.fb.group({...})` により、全項目の初期値と `Validators` を明示的に記述しています。
- **テンプレート（HTML）**: 共通項目とタブ内項目（`@if` 分岐）をすべて静的な `<input>` タグとして記述しています。

### 4.3 共通機能（`poc1` と同一仕様）
- **プロジェクトNo 存在チェック（`ProjectNumberService`）**: `/data/project-numbers.txt` を読み込み、未入力・リスト外は赤枠（`#dc2626`）、一致時は緑枠（`#16a34a`）で表示。
- **品番フォーマット（`PartNumberFormatDirective`）**: 画面表示は 5 桁ごとのハイフン区切り（`XXXXX-XXXXX-XXXXX`）、`FormControl` の内部値はハイフンなしの 15 桁を保持。
- **レイアウト（CSS）**: 2 列グリッドを基本とし、`projectNo` は `.field-single-row`（半幅で 1 行占有）、`partName` と `customerPartNumber` は `.field-wide`（1 行全幅）で表示。
