# 梱包仕様 PoC（poc1）設計書

## 1. 概要

本システムは、**モデル駆動型フォーム（Model-Driven Dynamic Form）** を採用した Angular アプリケーションの PoC です。
データモデル（`PackingSpec` およびその派生クラス）に入力制約（`CONSTRAINTS`）とフォーム定義（`FORM_FIELDS` / `SPECIFIC_FORM_FIELDS`）を集約し、フォームコンポーネント側がそれらを読み取って `FormGroup`・バリデーション・HTML 要素を動的に生成します。

---

## 2. `poc2`（静的リアクティブフォーム）との主な違い

| 比較項目 | `poc1`（モデル駆動型） | `poc2`（静的リアクティブフォーム） |
| :--- | :--- | :--- |
| **データモデルの形式** | クラス継承（`PackingSpec` 基底クラス + 派生クラス2種 + 派生不可クラス2種） | 軽量な `interface`（`PackingSpecBase`, `CustomerDeliverySpec`, `ProcurementSpec`） |
| **`core/models/` フォルダ** | **あり**（モデル・制約・フォームスキーマを集約） | なし（型定義・制約はフォームコンポーネント内に統合） |
| **HTML テンプレート** | `@for` を使ってモデル定義から動的生成 | 各 `<input>` 要素を 1 項目ずつ静的に記述 |
| **タブ内の項目切り替え** | `activeTabFields()` でモデルの配列を切り替え | `@if (activeTab() === 'customer')` で HTML を直接分岐 |
| **送信時の出力データ** | 各クラスのインスタンス（`new CustomerDeliverySpec(...)` 等） | 同じプロパティ構造を持つプレーンオブジェクト |
| **項目追加時の修正箇所** | 主にモデル側（`FORM_FIELDS`）のみ | コンポーネント TS（`FormGroup`・型）と HTML の両方 |

---

## 3. データモデルクラス設計図

基底クラス（`PackingSpec`）、派生クラス（`CustomerDeliverySpec` / `ProcurementSpec`）、および独立した派生不可モデル（`ShipFrom` / `ShipTo`）の関係は以下の通りです。

```mermaid
classDiagram
    class PackingSpec["梱包仕様 (PackingSpec)"] {
        <<基底クラス>>
        +入力制約定義
        +フォーム項目定義
        +プロジェクトNo: 数値6桁
        +品番: 英数字15桁
        +品名: 文字列30桁
        +出荷元: 出荷元
        +納入先: 納入先
        +収容数: 数値1〜999
    }

    class CustomerDeliverySpec["得意先納入仕様 (CustomerDeliverySpec)"] {
        <<派生クラス>>
        +入力制約定義
        +固有フォーム項目定義
        +得意先品番: 文字列30桁
        +搭載車種: 文字列5桁
    }

    class ProcurementSpec["調達仕様 (ProcurementSpec)"] {
        <<派生クラス>>
        +入力制約定義
        +固有フォーム項目定義
        +通箱賃貸: 真偽値
        +賃料: 日本円
    }

    class ShipFrom["出荷元 (ShipFrom)"] {
        <<独立・派生不可>>
        +入力制約定義
        +出荷元コード: 文字列5桁
        +生成(コード)
    }

    class ShipTo["納入先 (ShipTo)"] {
        <<独立・派生不可>>
        +入力制約定義
        +納入先コード: 文字列5桁
        +生成(コード)
    }

    PackingSpec <|-- CustomerDeliverySpec : 継承
    PackingSpec <|-- ProcurementSpec : 継承
    PackingSpec *-- ShipFrom : 保持
    PackingSpec *-- ShipTo : 保持
```

### 派生クラス間のプロパティ比較

| プロパティ名 | `CustomerDeliverySpec`<br>（得意先納入仕様） | `ProcurementSpec`<br>（調達仕様） | 定義元 / 備考 |
| :--- | :---: | :---: | :--- |
| `projectNo` | ○ | ○ | `PackingSpec`（数値6桁） |
| `partNumber` | ○ | ○ | `PackingSpec`（英数字15桁） |
| `partName` | ○ | ○ | `PackingSpec`（文字列30桁） |
| `shipFrom` | ○ | ○ | `PackingSpec`（`ShipFrom.code`: 5桁） |
| `shipTo` | ○ | ○ | `PackingSpec`（`ShipTo.code`: 5桁） |
| `capacity` | ○ | ○ | `PackingSpec`（数値1〜999） |
| `customerPartNumber` | ○ | × | `CustomerDeliverySpec`（文字列30桁） |
| `vehicleModel` | ○ | × | `CustomerDeliverySpec`（文字列5桁） |
| `isReturnableBoxRented` | × | ○ | `ProcurementSpec`（boolean） |
| `rentalFeeJpy` | × | ○ | `ProcurementSpec`（日本円） |

---

## 4. ディレクトリ構成と責務

| パス | 役割 |
| :--- | :--- |
| `src/app/core/models/` | データモデル、入力制約（`CONSTRAINTS`）、フォームスキーマ定義 |
| `src/app/core/services/` | 外部データ取得・共通ビジネスロジック（`ProjectNumberService`） |
| `src/app/shared/components/` | 再利用可能な UI コンポーネント（`PackingSpecFormComponent`） |
| `src/app/shared/directives/` | DOM・入力制御ディレクティブ（`PartNumberFormatDirective`） |
| `public/data/` | 静的テキストデータ（`project-numbers.txt`：有効なプロジェクトNo 100件） |

---

## 5. モデル駆動型フォームの実装詳細

### 4.1 データモデルと制約・スキーマの一元化
- **`PackingSpec`（基底クラス）**
  - 共通項目（`projectNo`, `partNumber`, `partName`, `shipFrom`, `shipTo`, `capacity`）を保持。
  - `ShipFrom` / `ShipTo` は `private constructor` + `static create()` により継承を禁止した値オブジェクトとして分離。
- **派生クラス**
  - `CustomerDeliverySpec`（得意先納入仕様）：`customerPartNumber`, `vehicleModel` を追加。
  - `ProcurementSpec`（調達仕様）：`isReturnableBoxRented`, `rentalFeeJpy` を追加。

### 4.2 動的フォーム生成（`PackingSpecFormComponent`）
- コンポーネント起動時に `PackingSpec.FORM_FIELDS` と各派生クラスの `SPECIFIC_FORM_FIELDS` を読み取り、`buildForm()` / `buildValidators()` で `FormGroup` とバリデーションを自動構築します。
- テンプレート側では `@for` により、共通項目および選択中タブ（`activeTab`）の項目を動的に描画します。
- レイアウト制御もモデル側のフラグで指定します：
  - デフォルト：2列グリッドで横並び
  - `wide: true`：1行全幅で表示（`partName`, `customerPartNumber`）
  - `singleRow: true`：半幅のまま1行1入力欄として独立表示（`projectNo`）

### 4.3 個別入力制御・バリデーション
- **プロジェクトNo 存在チェック（`ProjectNumberService`）**
  - `/data/project-numbers.txt` を非同期で読み込み、入力値がリストに存在しない場合や未入力時は赤枠（`#dc2626`）、一致時は緑枠（`#16a34a`）で表示します。
- **品番フォーマット（`PartNumberFormatDirective`）**
  - `ControlValueAccessor` を実装し、画面上の `<input>` には 5 桁ごとのハイフン区切り（`XXXXX-XXXXX-XXXXX`）を表示しつつ、`FormControl`（送信データ）にはハイフンを除いた英数字 15 桁のみを保持します。

