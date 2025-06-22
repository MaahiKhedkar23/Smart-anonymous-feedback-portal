from flask import Flask, render_template, request
import mysql.connector
from nltk.sentiment.vader import SentimentIntensityAnalyzer
import nltk
from textblob import TextBlob
from datetime import datetime


# Download VADER only once
nltk.download('vader_lexicon')

app = Flask(__name__)

# Database configuration
db_config = {
    "host": "localhost",
    "user": "root",
    "password": "mysql",
    "database": "sample"
}

# Establish database connection
db = mysql.connector.connect(**db_config)
cursor = db.cursor()

# Autocorrect using TextBlob
def autocorrect(text):
    return str(TextBlob(text).correct())

# Sentiment analyzer
sia = SentimentIntensityAnalyzer()

def classify_sentiment(text):
    score = sia.polarity_scores(text)
    compound = score['compound']
    if compound >= 0.05:
        return "Positive"
    elif compound <= -0.05:
        return "Negative"
    else:
        return "Neutral"

# Routes
@app.route('/')
def home():
    return render_template('home.html')

@app.route('/user')
def user():
    return render_template('user.html')

@app.route('/submit', methods=['POST'])
def submit():
    msg = request.form['message']
    clean_msg = autocorrect(msg)
    sentiment_label = classify_sentiment(clean_msg)

    try:
        cursor.execute(
            "INSERT INTO feedback (message, sentiment, timestamp) VALUES (%s, %s, NOW())",
            (clean_msg, sentiment_label)
        )
        db.commit()
    except mysql.connector.Error as err:
        print("Error:", err)

    return render_template("user.html", submitted=True)


@app.route('/admin')
def admin():
    db = mysql.connector.connect(
        host="localhost",
        user="root",
        password="mysql", 
        database="sample"
    )
    cursor = db.cursor()

    # Get filters
    start_date = request.args.get('start_date')
    end_date = request.args.get('end_date')
    sentiment_filter = request.args.get('sentiment')

    # Base query
    query = "SELECT * FROM feedback WHERE 1=1"
    params = []

    if start_date:
        query += " AND DATE(time) >= %s"
        params.append(start_date)
    if end_date:
        query += " AND DATE(time) <= %s"
        params.append(end_date)
    if sentiment_filter:
        query += " AND sentiment = %s"
        params.append(sentiment_filter)

    query += " ORDER BY id DESC"

    cursor.execute(query, tuple(params))
    entries = cursor.fetchall()

    # Count sentiments
    positive_count = sum(1 for entry in entries if entry[3] == 'Positive')
    negative_count = sum(1 for entry in entries if entry[3] == 'Negative')
    neutral_count = sum(1 for entry in entries if entry[3] == 'Neutral')

    return render_template(
        'admin.html',
        entries=entries,
        positive_count=positive_count,
        negative_count=negative_count,
        neutral_count=neutral_count
    )


if __name__ == "__main__":
    app.run(debug=True)
