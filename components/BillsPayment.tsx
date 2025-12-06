import React, { useState } from 'react';
import type { BillsPaymentResponse, CashInResponse } from '@/utils/schemas';
import {
  CreditCard,
  Zap,
  Droplet,
  Wifi,
  Phone,
  Building2,
  FileText,
  CheckCircle,
  PlusCircle,
  Banknote,
} from 'lucide-react';

const BillsPayment: React.FC = () => {
  const [selectedWallet, setSelectedWallet] = useState<'gcash' | 'maya'>('gcash');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedBiller, setSelectedBiller] = useState<string | null>(null);
  const [accountNumber, setAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showCashIn, setShowCashIn] = useState(false);
  const [cashInMethod, setCashInMethod] = useState<string | null>(null);
  const [cashInAmount, setCashInAmount] = useState('');
  const [showBillAcceptor, setShowBillAcceptor] = useState(false);
  const [insertedBills, setInsertedBills] = useState<number[]>([]);
  const [totalInserted, setTotalInserted] = useState(0);
  const [recipientNumber, setRecipientNumber] = useState('');
  const [txnId, setTxnId] = useState<string | null>(null);

  const categories = [
    { id: 'electricity', name: 'Electricity', icon: Zap, color: 'bg-yellow-500' },
    { id: 'water', name: 'Water', icon: Droplet, color: 'bg-blue-500' },
    { id: 'internet', name: 'Internet', icon: Wifi, color: 'bg-purple-500' },
    { id: 'mobile', name: 'Mobile', icon: Phone, color: 'bg-green-500' },
    { id: 'government', name: 'Government', icon: Building2, color: 'bg-red-500' },
    { id: 'credit', name: 'Credit Card', icon: CreditCard, color: 'bg-indigo-500' },
  ];

  const generateTxnId = () => Math.random().toString(36).slice(2, 11).toUpperCase();

  const apiPayBill = async (
    payload: { biller: string; accountNumber: string; amount: number; wallet?: 'gcash' | 'maya' }
  ): Promise<BillsPaymentResponse> => {
    const res = await fetch('/api/payments/bills', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await res.text());
    return (await res.json()) as BillsPaymentResponse;
  };

  const apiCashIn = async (
    payload: { wallet: 'gcash' | 'maya'; recipient: string; amount: number; method?: string }
  ): Promise<CashInResponse> => {
    const res = await fetch('/api/wallets/cash-in', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(await res.text());
    return (await res.json()) as CashInResponse;
  };

  const billers: Record<string, string[]> = {
    electricity: ['Meralco', 'Manila Electric Company', 'Visayan Electric'],
    water: ['Manila Water', 'Maynilad', 'Prime Water'],
    internet: ['PLDT', 'Globe', 'Converge', 'Sky Cable'],
    mobile: ['Smart', 'Globe', 'DITO', 'TM'],
    government: ['SSS', 'PhilHealth', 'Pag-IBIG', 'BIR'],
    credit: ['BDO', 'BPI', 'Metrobank', 'Security Bank'],
  };

  const cashInMethods = [
    { id: 'bills', name: 'Cash Bills', description: 'Insert Philippine peso bills' },
    { id: 'bank', name: 'Bank Transfer', description: 'Via InstaPay/PESONet' },
    { id: 'otc', name: 'Over the Counter', description: '7-Eleven, MLhuillier, etc.' },
    { id: 'card', name: 'Debit/Credit Card', description: 'Visa, Mastercard' },
  ];

  const philippineBills = [
    { value: 20, color: 'bg-orange-100 border-orange-400' },
    { value: 50, color: 'bg-red-100 border-red-400' },
    { value: 100, color: 'bg-purple-100 border-purple-400' },
    { value: 200, color: 'bg-green-100 border-green-400' },
    { value: 500, color: 'bg-yellow-100 border-yellow-400' },
    { value: 1000, color: 'bg-blue-100 border-blue-400' },
  ];

  const insertBill = (billValue: number) => {
    setInsertedBills((prev) => [...prev, billValue]);
    setTotalInserted((prev) => prev + billValue);
  };

  const cancelBillAcceptor = () => {
    setInsertedBills([]);
    setTotalInserted(0);
    setShowBillAcceptor(false);
  };

  const confirmBillInsertion = async () => {
    if (totalInserted > 0 && recipientNumber) {
      setError(null);
      setLoading(true);
      try {
        const resp = await apiCashIn({
          wallet: selectedWallet,
          recipient: recipientNumber,
          amount: totalInserted,
          method: 'bills',
        });
        setCashInAmount(totalInserted.toString());
        setTxnId(resp.transactionId);
        setPaymentSuccess(true);
        setTimeout(() => {
          setPaymentSuccess(false);
          setShowCashIn(false);
          setShowBillAcceptor(false);
          setCashInAmount('');
          setCashInMethod(null);
          setInsertedBills([]);
          setTotalInserted(0);
          setRecipientNumber('');
        }, 3000);
      } catch (e) {
        setError('Cash-in (bills) failed.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handlePayment = async () => {
    if (accountNumber && amount && selectedBiller) {
      setError(null);
      setLoading(true);
      try {
        const resp = await apiPayBill({
          biller: selectedBiller,
          accountNumber,
          amount: Number(amount),
          wallet: selectedWallet,
        });
        setTxnId(resp.transactionId);
        setPaymentSuccess(true);
        setTimeout(() => {
          setPaymentSuccess(false);
          setAccountNumber('');
          setAmount('');
          setSelectedBiller(null);
          setSelectedCategory(null);
        }, 3000);
      } catch (e) {
        setError('Payment failed.');
      } finally {
        setLoading(false);
      }
    }
  };

  const handleCashIn = async () => {
    if (cashInMethod === 'bills') {
      setShowBillAcceptor(true);
    } else if (cashInAmount && cashInMethod && recipientNumber) {
      setError(null);
      setLoading(true);
      try {
        const resp = await apiCashIn({
          wallet: selectedWallet,
          recipient: recipientNumber,
          amount: Number(cashInAmount),
          method: cashInMethod,
        });
        setTxnId(resp.transactionId);
        setPaymentSuccess(true);
        setTimeout(() => {
          setPaymentSuccess(false);
          setShowCashIn(false);
          setCashInAmount('');
          setCashInMethod(null);
          setRecipientNumber('');
        }, 3000);
      } catch (e) {
        setError('Cash-in failed.');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Bills Payment & Cash In</h1>
          <p className="text-gray-600">Pay your bills and add money quickly and securely</p>
        </div>

        {error && (
          <div className="mb-4">
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          </div>
        )}

        {/* Main Navigation */}
        <div className="bg-white rounded-2xl shadow-lg p-4 mb-6">
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                setShowCashIn(false);
                setSelectedCategory(null);
                setSelectedBiller(null);
              }}
              className={`py-3 px-6 rounded-xl font-semibold transition-all ${
                !showCashIn ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <FileText className="inline mr-2" size={20} />
              Pay Bills
            </button>
            <button
              onClick={() => {
                setShowCashIn(true);
                setSelectedCategory(null);
                setSelectedBiller(null);
              }}
              className={`py-3 px-6 rounded-xl font-semibold transition-all ${
                showCashIn ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <PlusCircle className="inline mr-2" size={20} />
              Cash In
            </button>
          </div>
        </div>

        {/* Wallet Selection */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4 text-gray-800">Select E-Wallet Service</h2>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => setSelectedWallet('gcash')}
              className={`p-6 rounded-xl border-2 transition-all ${
                selectedWallet === 'gcash' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'
              }`}
            >
              <div className="text-4xl font-bold text-blue-600 mb-2">GCash</div>
              <div className="text-sm text-gray-600">Pay bills & cash in</div>
            </button>
            <button
              onClick={() => setSelectedWallet('maya')}
              className={`p-6 rounded-xl border-2 transition-all ${
                selectedWallet === 'maya' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-green-300'
              }`}
            >
              <div className="text-4xl font-bold text-green-600 mb-2">Maya</div>
              <div className="text-sm text-gray-600">Pay bills & cash in</div>
            </button>
          </div>
        </div>

        {/* Category Selection */}
        {!showCashIn && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4 text-gray-800">Bill Category</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <button
                    key={category.id}
                    onClick={() => {
                      setSelectedCategory(category.id);
                      setSelectedBiller(null);
                    }}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      selectedCategory === category.id
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    <div className={`${category.color} w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-2`}>
                      <Icon className="text-white" size={24} />
                    </div>
                    <div className="text-sm font-medium text-gray-700">{category.name}</div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Biller Selection */}
        {selectedCategory && !showCashIn && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4 text-gray-800">Select Biller</h2>
            <div className="grid grid-cols-2 gap-3">
              {billers[selectedCategory].map((biller) => (
                <button
                  key={biller}
                  onClick={() => setSelectedBiller(biller)}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    selectedBiller === biller
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-gray-200 hover:border-indigo-300'
                  }`}
                >
                  <div className="text-sm font-medium text-gray-700">{biller}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Payment Form */}
        {selectedBiller && !showCashIn && (
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="text-lg font-semibold mb-4 text-gray-800">Payment Details</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Account Number</label>
                <input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-indigo-500 focus:outline-none"
                  placeholder="Enter account number"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Amount (PHP)</label>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-indigo-500 focus:outline-none"
                  placeholder="0.00"
                />
              </div>
              <button
                onClick={handlePayment}
                disabled={loading || !accountNumber || !amount}
                className={`w-full py-4 rounded-xl font-semibold text-white transition-all ${
                  !loading && accountNumber && amount ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-gray-300 cursor-not-allowed'
                }`}
              >
                {loading ? 'Processing…' : `Pay with ${selectedWallet === 'gcash' ? 'GCash' : 'Maya'}`}
              </button>
            </div>
          </div>
        )}

        {/* Cash In Section */}
        {showCashIn && (
          <>
            <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
              <h2 className="text-lg font-semibold mb-4 text-gray-800">Select Cash In Method</h2>
              <div className="space-y-3">
                {cashInMethods.map((method) => (
                  <button
                    key={method.id}
                    onClick={() => setCashInMethod(method.id)}
                    className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                      cashInMethod === method.id
                        ? 'border-indigo-500 bg-indigo-50'
                        : 'border-gray-200 hover:border-indigo-300'
                    }`}
                  >
                    <div className="font-medium text-gray-800">{method.name}</div>
                    <div className="text-sm text-gray-500">{method.description}</div>
                  </button>
                ))}
              </div>
            </div>

            {cashInMethod && (
              <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
                <h2 className="text-lg font-semibold mb-4 text-gray-800">
                  {cashInMethod === 'bills' ? 'Recipient Details' : 'Cash In Details'}
                </h2>

                <div className="space-y-4">
                  {/* Recipient Mobile Number */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {selectedWallet === 'gcash' ? 'GCash' : 'Maya'} Mobile Number
                    </label>
                    <input
                      type="tel"
                      value={recipientNumber}
                      onChange={(e) => setRecipientNumber(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-indigo-500 focus:outline-none"
                      placeholder="09XX XXX XXXX"
                      maxLength={11}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Enter the mobile number registered to {selectedWallet === 'gcash' ? 'GCash' : 'Maya'}
                    </p>
                  </div>

                  {cashInMethod === 'bills' ? (
                    <button
                      onClick={handleCashIn}
                      disabled={loading || !recipientNumber || recipientNumber.length < 11}
                      className={`w-full py-4 rounded-xl font-semibold text-white transition-all ${
                        !loading && recipientNumber && recipientNumber.length >= 11
                          ? 'bg-indigo-600 hover:bg-indigo-700'
                          : 'bg-gray-300 cursor-not-allowed'
                      }`}
                    >
                      <Banknote className="inline mr-2" size={20} />
                      {loading ? 'Processing…' : 'Open Bill Acceptor'}
                    </button>
                  ) : (
                    <>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Amount (PHP)</label>
                        <input
                          type="number"
                          value={cashInAmount}
                          onChange={(e) => setCashInAmount(e.target.value)}
                          className="w-full px-4 py-3 rounded-lg border-2 border-gray-200 focus:border-indigo-500 focus:outline-none"
                          placeholder="0.00"
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {[100, 500, 1000, 2000, 5000, 10000].map((preset) => (
                          <button
                            key={preset}
                            onClick={() => setCashInAmount(preset.toString())}
                            className="py-2 px-4 rounded-lg border-2 border-gray-200 hover:border-indigo-300 text-sm font-medium text-gray-700"
                          >
                            ₱{preset}
                          </button>
                        ))}
                      </div>
                      <button
                        onClick={handleCashIn}
                        disabled={
                          loading || !cashInAmount || Number(cashInAmount) <= 0 || !recipientNumber || recipientNumber.length < 11
                        }
                        className={`w-full py-4 rounded-xl font-semibold text-white transition-all ${
                          !loading && cashInAmount && Number(cashInAmount) > 0 && recipientNumber && recipientNumber.length >= 11
                            ? 'bg-indigo-600 hover:bg-indigo-700'
                            : 'bg-gray-300 cursor-not-allowed'
                        }`}
                      >
                        {loading ? 'Processing…' : `Add Money to ${selectedWallet === 'gcash' ? 'GCash' : 'Maya'}`}
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* Bill Acceptor Modal */}
        {showBillAcceptor && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-8 max-w-md w-full">
              <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">Bill Acceptor</h3>

              {/* Recipient Info Display */}
              <div className="bg-indigo-50 border-2 border-indigo-200 rounded-xl p-4 mb-4">
                <div className="text-xs text-indigo-600 font-medium mb-1">Recipient</div>
                <div className="text-lg font-bold text-indigo-900">{recipientNumber}</div>
                <div className="text-xs text-indigo-600">{selectedWallet === 'gcash' ? 'GCash' : 'Maya'} Account</div>
              </div>

              {/* Display Area */}
              <div className="bg-gray-100 rounded-xl p-6 mb-6">
                <div className="text-center mb-4">
                  <div className="text-sm text-gray-600 mb-2">Total Amount</div>
                  <div className="text-4xl font-bold text-indigo-600">
                    ₱{totalInserted.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                </div>

                {insertedBills.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-gray-300">
                    <div className="text-xs text-gray-600 mb-2">Inserted Bills:</div>
                    <div className="flex flex-wrap gap-1">
                      {insertedBills.map((bill, index) => (
                        <span key={index} className="bg-indigo-100 text-indigo-700 px-2 py-1 rounded text-xs">
                          ₱{bill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Bill Buttons */}
              <div className="mb-6">
                <div className="text-sm font-medium text-gray-700 mb-3">Select bills to insert:</div>
                <div className="grid grid-cols-3 gap-2">
                  {philippineBills.map((bill) => (
                    <button
                      key={bill.value}
                      onClick={() => insertBill(bill.value)}
                      className={`${bill.color} border-2 py-4 px-3 rounded-lg font-bold text-gray-800 hover:opacity-80 transition-all text-center`}
                    >
                      <div className="text-xs mb-1">PHP</div>
                      <div className="text-lg">{bill.value}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={cancelBillAcceptor}
                  className="py-3 px-6 rounded-xl font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300 transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmBillInsertion}
                  disabled={totalInserted === 0}
                  className={`py-3 px-6 rounded-xl font-semibold text-white transition-all ${
                    totalInserted > 0 ? 'bg-green-600 hover:bg-green-700' : 'bg-gray-300 cursor-not-allowed'
                  }`}
                >
                  Confirm ₱{totalInserted.toLocaleString()}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Success Message */}
        {paymentSuccess && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-8 max-w-sm w-full text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle className="text-green-600" size={32} />
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">
                {showCashIn ? 'Cash In Successful!' : 'Payment Successful!'}
              </h3>
              <p className="text-gray-600 mb-4">
                {showCashIn ? (
                  <>
                    ₱{Number(cashInAmount || 0).toLocaleString()} has been added to {recipientNumber} (
                    {selectedWallet === 'gcash' ? 'GCash' : 'Maya'}).
                  </>
                ) : (
                  <>
                    Your payment of ₱{Number(amount || 0).toLocaleString()} to {selectedBiller} has been processed.
                  </>
                )}
              </p>
              <div className="text-sm text-gray-500">
                Transaction ID: {txnId ?? ''}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default BillsPayment;
