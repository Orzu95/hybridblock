T={}
def X(names,*x,**o):
    for n in names.split():
        d=T.setdefault(n,{'x':[],'opt':{},'set':[]});d['x']+=list(x)
        for k,v in o.items(): (d['set'].append(v) if k=='set' else d['opt'].__setitem__(k,v))
# Drücken: oben gestreckt
X('bankdruecken bankdruecken_eng bankdruecken_kh bodendruecken schraegbank_kh schraegbank_lh skull_crusher skull_crusher_kh',('a','A','z',172))
X('fliegende_kh schraegbank_fliegende',('a','A','z',160),arm='arc')
X('incline_cable_fly',('a','A','f',158),arm='arc');X('low_high_fly',('b','A','r',155),arm='arc');X('cable_fly',('a','A','f',158),('b','A','f',158),arm='arc')
X('fliegende_stand',arm='arc')
X('schraegbank_maschine negativ_brustpresse',('b','A','r',170));X('skull_crusher_schraegbank',('b','A','z',172))
X('sled_press',('b','A','r',170));X('sots_press',('b','A','z',172))
# Ziehen: unten / vorne gestreckt
X('langhantelrudern langhantelrudern_untergriff kh_rudern_beidarmig high_row',('a','A','z',172))
X('kh_rudern_einarmig meadows_row',('a','R','z',172));X('kh_rudern_einarmig',('*','L','z',170))
X('klimmzug klimmzug_gewicht chin_up klimmzug_neutral chin_up_gewicht klimmzug_fuesse_erhoeht',('a','A','b',172))
X('hanging_leg_raise hanging_knee_raise',('a','A','b',172),('b','A','b',172));X('toes_to_bar',('a','A','b',172),('b','A','b',170))
X('latzug latzug_untergriff',('a','A','z',172));X('latzug_einarmig',('a','R','z',172));X('kabelrudern',('a','A','r',172));X('rudergeraet',('a','A','r',172),leg='c')
X('straight_arm_pulldown',('a','A','r',166),('b','A','r',166),arm='arc')
# Heben
X('kreuzheben power_clean',('a','A','bz',173));X('kreuzheben sumo_kreuzheben rdl rdl_kh trap_bar',('b','A','z',174));X('rdl rdl_kh upright_row upright_row_kh langhantel_curl ez_curl reverse_curl sl_rdl',('a','A','z',174));X('sl_rdl',('b','A','z',174))
X('hang_power_clean',('a','A','r',173));X('kettlebell_swing',('a','A','r',173),('b','A','r',173),arm='arc')
# Arme
X('trizeps_ueberkopf_kabel',('b','A','f',172));X('trizeps_ueberkopf_kh trizeps_ueberkopf_kh_sitzend',('b','A','z',170));X('trizeps_kickback',('b','A','r',172));X('cross_body_trizeps',('b','L','f',170))
X('hollow_pullover',('a','A','r',165),('b','A','r',165),arm='arc');X('ab_wheel',('a','A','r',170),('b','A','r',170),arm='arc')
X('landmine_langsitz landmine_kniestand',('b','A','r',170));X('dips dips_gewicht ring_dips dips_aufrecht dips_vorgeneigt',('a','A','b',172))
X('swiss_ball_pass',('a','A','z',170))
# Beine
X('beinstrecker',('b','F','r',174));X('beinbeuger_sitzend',('a','F','r',170));X('beinbeuger_liegend',('a','F','r',172))
X('hip_cars kabel_abduktion beinbeuger_stehend wadenheben_stehend tibialis_raise straddle_squat landmine_hip_lock',fixh=1)

X('sl_rdl',leg1='L',b=dict(leg1t=160));X('hip_cars kabel_abduktion',stand=0);X('hip_cars',leg1='R');X('kabel_abduktion',leg1='L')
X('hang_power_clean',a=dict(stand=0));X('rudergeraet',b=dict(kx=166));X('kabelrudern',kx=155)
X('hanging_leg_raise toes_to_bar',('a','F','r',172),('b','F','r',170));X('hanging_knee_raise',('a','F','r',172));X('v_up',('b','F','r',170))
X('beinbeuger_stehend',stand=0)
X('wall_slide',('b','A','z',150));X('hang_snatch_high_pull',a=dict(stand=0));X('beinheben_einzeln',('b','F','r',172));X('beckenheben_bauch',('b','F','r',168));X('powell_raise',('a','R','f',168),('b','R','f',168),arm='arc')
X('hyperextension',('*','F','r',172));X('box_step_down box_step_down_kb curtsy_step_down',a=dict(leg1='L'));X('landmine_rdl_bstance',leg1='L',b=dict(leg1t=158));X('fliegende_stand',('b','A','f',152))
