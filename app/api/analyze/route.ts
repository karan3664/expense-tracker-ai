import { NextRequest, NextResponse } from 'next/server';
import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

export async function POST(req: NextRequest) {
  try {
    const { expenses, budget } = await req.json();

    // Calculate totals by category
    const byCategory = expenses.reduce((acc: any, exp: any) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {});

    const totalSpent = expenses.reduce((sum: number, exp: any) => sum + exp.amount, 0);
    const remaining = budget - totalSpent;
    const percentUsed = ((totalSpent / budget) * 100).toFixed(1);

    // Generate AI advice
    const prompt = `Based on this spending data, provide specific financial advice:
    
Budget: $${budget}
Total Spent: $${totalSpent}
Remaining: $${remaining}
Percentage Used: ${percentUsed}%

Spending by category:
${Object.entries(byCategory).map(([cat, amount]: any) => `${cat}: $${amount}`).join('\n')}

Provide:
1. Overall assessment (1-2 sentences)
2. Top 3 specific recommendations to improve spending
3. Money-saving tips based on their patterns
4. Warning if overspending (if applicable)`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 500
    });

    const advice = response.choices[0].message.content;

    return NextResponse.json({
      analysis: {
        totalBudget: budget,
        totalSpent,
        remaining,
        percentUsed,
        byCategory
      },
      advice,
      status: remaining > 0 ? 'okay' : 'overspent'
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
