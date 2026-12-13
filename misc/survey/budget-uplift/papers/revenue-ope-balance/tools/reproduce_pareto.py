# Re-runs synthetic_experiments.ipynb (github.com/nnnnishi/pricai2024balancing, MIT License)
# cell by cell, in the same RNG order, and writes the non-dominated trials of both studies to JSON.
import json
import sys
import numpy as np
import optuna

np.random.seed(0)
x = np.random.rand(10000, 4)
r0 = np.random.normal(0, 1, 10000)
r1 = 1 * x[:, 1] + 1 * x[:, 2] + np.random.normal(0, 1, 10000)


def pi(x, pi_list, pi_prob):
    a_pi1 = np.array([np.random.rand(len(x)) < x[:, 0]])
    a_pi2 = np.array([x[:, 1] >= 0.5])
    a_pi3 = np.array([x[:, 2] >= 0.5])
    a = np.where(pi_list == 1, a_pi1, np.where(pi_list == 2, a_pi2, a_pi3))[0]
    w = (
        x[:, 0] * pi_prob[0]
        + np.where(x[:, 1] >= 0.5, 1, 0) * pi_prob[1]
        + np.where(x[:, 2] >= 0.5, 1, 0) * pi_prob[2]
    )
    return a, w


def calc_revenue(a, r0, r1):
    return np.where(a, r1, r0).mean()


def calc_eval(a, w, r0, r1, x, eval_policy):
    if eval_policy == "ep1":
        ep_a = np.random.rand(len(x)) < np.where(x[:, 1] >= 0.5, 0.8, 0.2)
        ep_w = np.where(x[:, 1] >= 0.5, 0.8, 0.2)
    else:
        ep_a = np.random.rand(len(x)) < np.where(x[:, 1] >= 0.5, 0.8, 0.2)
        ep_w = np.where(x[:, 1] >= 0.5, 0.2, 0.8)
    eval_r = np.where(a, r1, 0) * (ep_w / w) + np.where(a, 0, r0) * (
        (1 - ep_w) / (1 - w)
    )
    truth_r = np.where(ep_a, r1, r0)
    return np.mean(np.square(eval_r - truth_r))


def run(ep):
    def obj(trial):
        p1 = trial.suggest_float("pi1_prob", 0.01, 1)
        p2 = trial.suggest_float("pi2_prob", 0, 1 - p1)
        pp = [p1, p2, 1 - p1 - p2]
        pl = np.random.choice([1, 2, 3], size=len(x), p=pp)
        a, w = pi(x, pl, pp)
        return calc_revenue(a, r0, r1), calc_eval(a, w, r0, r1, x, ep)

    st = optuna.create_study(
        directions=["maximize", "minimize"],
        sampler=optuna.samplers.NSGAIISampler(seed=0),
    )
    optuna.logging.disable_default_handler()
    st.optimize(obj, n_trials=1000)
    T = [
        (t.params["pi1_prob"], t.params["pi2_prob"], t.values[0], t.values[1])
        for t in st.trials
    ]
    dom = [False] * len(T)
    for i in range(len(T)):
        for j in range(len(T)):
            if i == j or dom[j]:
                continue
            if T[j][2] >= T[i][2] and T[j][3] <= T[i][3]:
                dom[i] = True
                break
    P = sorted([T[i] for i in range(len(T)) if not dom[i]], key=lambda t: t[2])
    return [
        dict(
            a1=round(a, 4),
            a2=round(b, 4),
            a3=round(1 - a - b, 4),
            revenue=round(r, 5),
            ope=round(e, 4),
        )
        for a, b, r, e in P
    ]


if __name__ == "__main__":
    out = {"positive": run("ep1"), "negative": run("ep2")}
    with open(sys.argv[1], "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1)
    for k, v in out.items():
        n = len(v)
        idx = [0, n // 4 - 1, n // 2 - 1, n // 4 * 3 - 1, n - 1]
        print(k, n, "points; labelled a1 =", [round(v[i]["a1"], 2) for i in idx])
        print(
            "  revenue",
            v[0]["revenue"],
            "->",
            v[-1]["revenue"],
            "| ope",
            v[0]["ope"],
            "->",
            v[-1]["ope"],
        )
